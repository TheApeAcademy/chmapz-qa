# bug-report-bot

Reads a Playwright JSON report and writes one defect report per distinct failure, in Markdown and, if asked, as GitHub issue payloads.

## Where it fits in the STLC

**Test execution -> defect reporting.** After a run, someone has to turn red tests into defect reports: environment, steps, expected, actual, evidence, a first severity. This tool writes that first draft so the person triaging starts from a complete, consistent report and spends their time on the judgement: product, test or environment defect, final severity, priority.

It does not triage. Every report says "Root cause: Not known" and "Priority: To be set at triage".

## What it does

1. Reads the report and flattens nested `describe` blocks into one row per test and project.
2. Takes every test with status `unexpected` (and, with `--include-flaky`, tests that failed then passed on retry). For each, uses the last failed attempt.
3. Parses the error: matcher (`toHaveURL`, `toHaveText`, ...), expected and received values, locator, strict-mode violations, test timeouts and what the test was waiting for, error location, and the spec line from the stack when the error is in a helper.
4. Builds an **error signature** from what went wrong (headline, expected, received, locator), not from where. Values that change between runs (ids such as `club-a28e0e97`, host and port, e-mails, UUIDs, timestamps) are normalised. Failures with the same signature become **one report with N occurrences**.
5. Suggests a **severity** from a rules file (tags, title, file and error patterns). The highest matching rule wins.
6. Adds **triage hints** (ambiguous locator, wording change, case-only difference, count change, missing content, navigation, timeout, network). Hints never change severity.
7. Lists **steps**, from the best source available: `test.step` titles in the report, `step` annotations, the spec source (only if it still matches the run), the code frame in the error, or the test title.
8. Writes `index.md`, one `<ID>.md` per report, and optionally `issues.json`.

Report format follows the repo's defect format: Environment, Steps, Expected, Actual, Root cause, Impact, Suggested next step, Evidence, plus an Occurrences table.

## Install

Node 22.18 or later (runs TypeScript directly, no build step).

```bash
cd bots/bug-report-bot
npm ci
```

## Usage

```bash
node src/cli.ts <report.json> [options]
```

| Option | Meaning |
|---|---|
| `--out <dir>` | Output folder (default `./defects`) |
| `--rules <file.json>` | Severity rules (default [`rules/default-rules.json`](rules/default-rules.json)) |
| `--source-root <dir>` | Folder with the spec files, to list steps from source |
| `--base-url <url>` | Base URL the tests ran against |
| `--commit <sha>` | Build under test (otherwise `config.metadata.gitCommit` from the report, if present) |
| `--browser <text>` | Browser or device, when the project name does not say it |
| `--env <text>` | Environment name |
| `--id-prefix <text>` | Report ID prefix (default `BUG`) |
| `--include-flaky` | Also report tests that passed on retry |
| `--github-json` | Also write `issues.json` |

To produce a report from your own suite: `npx playwright test --reporter=json > report.json`, or set `reporter: [["json", { outputFile: "report.json" }]]`.

To post the issues (not done by this tool, and not done in this repo):

```bash
jq -c '.[]' issues.json | while read -r i; do gh api repos/OWNER/REPO/issues --input - <<< "$i"; done
```

### Severity rules

```json
{
  "default": "Medium",
  "rules": [
    { "id": "child-safety-tag", "severity": "Critical", "tags": ["@child-safety"], "reason": "..." },
    { "id": "security-tag", "severity": "High", "tags": ["@security"], "reason": "..." },
    { "id": "payment", "severity": "High", "title": "payment|checkout|webhook", "reason": "..." },
    { "id": "case-only-text", "severity": "Low", "caseOnlyTextDifference": true, "reason": "..." }
  ]
}
```

Conditions: `tags` (any of), `title` (regex on describe path + title), `file` (regex), `error` (regex on error text), `caseOnlyTextDifference`. All conditions in a rule must hold. A rule with no conditions never matches. Levels follow [docs/severity-priority.md](../../docs/severity-priority.md).

## Example output

From the [demo](demo/README.md) (Champzz Run 002, 14 failures):

```text
14 failed tests -> 10 defect reports in demo/output
  BUG-001  Low      x1  [00-public-site] the logo reads CHAMPZZ, never just CHAMP: expected "CHAMPZZ", got "Champzz"
  BUG-002  High     x4  [01-org-lifecycle and 3 more] sign up -> pending -> active by online payment (hosted checkout and redirect): getByLabel('Email') matched more than one element
  BUG-003  Critical x2  [03-auth and 1 more] Kid signs in with username + picture PIN and out: expected /\/k\/club-a28e0e97$/, got "http://localhost:3000/login?kid=1"
  ...
```

Full report example: [demo/output/BUG-003.md](demo/output/BUG-003.md). Comparison with the manual triage: [demo/README.md](demo/README.md) (grouping matched 10 of 10 root causes; severity matched 3 of 9, the other 6 rated higher).

## Tests

```bash
npm test        # vitest
npm run typecheck
```

60 unit tests in 4 files, all passing (2026-12-03). They include a regression check against the real Run 002 report: 14 failures, 10 groups, sizes `[1, 4, 2, 1, 1, 1, 1, 1, 1, 1]`.

## Design decisions

| Decision | Why |
|---|---|
| Signature from the error, not the location | The same bug often fails in several specs. Run 002's kid sign-out bug failed in `03-auth` and `04-isolation`; location-based grouping would split it. |
| Normalise ids, hosts, e-mails, timestamps | Tests create fresh data each run. Without this, every failure looks unique. |
| Highest matching severity wins | Under-rating a safety or isolation defect costs more than over-rating a cosmetic one. A person lowers it at triage. |
| Severity and type are separate | Rules suggest impact. Only a person can tell a product defect from a stale test. |
| Check the source against the run before using it | Spec files change after a run. Steps from a changed file would be wrong without anyone noticing. The bot compares the error's code frame (or the helper call on the stack line) with the file and falls back, with a note, if they differ. |
| Attachments checked for existence | Report paths point to the machine that ran the tests. The report says when a file is not there instead of linking to nothing. |
| No runtime dependencies, Node type stripping | Runs anywhere Node 22.18+ runs, no build. |
| Deterministic only | Same input, same output, so the reports can be reviewed and diffed. No LLM mode: not implemented, Not run (no API key). |

## Limitations

- Does not classify product vs test vs environment defects. Hints are pattern matches, not diagnosis.
- Severity rules are keyword based. Titles that do not describe what the test protects get the default (Medium).
- Steps are only as good as the report: without `test.step` and with a changed spec file, only the few lines in the error's code frame are available.
- One report file per run. Merging several runs is the job of [flaky-test-hunter](../flaky-test-hunter/).
- Links inside `issues.json` bodies are relative to the output folder; they will not resolve inside a GitHub issue.
- Does not post issues, read traces or open screenshots.
