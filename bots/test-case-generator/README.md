# test-case-generator

Reads a structured feature spec (YAML or JSON) and derives test cases with standard test design techniques. Writes a Markdown document, a CSV file and, optionally, Playwright spec skeletons.

## Where it fits in the STLC

**Test design.** After the requirements are analysed and before execution, a tester turns field rules, business rules and roles into concrete cases. The techniques are mechanical once the rules are written down; the judgement is in writing the rules down correctly. This tool does the mechanical part the same way every time and lists what the rules leave open as questions for the product owner.

## Techniques

| Technique | Input in the spec | What it generates |
|---|---|---|
| Equivalence partitioning (EP) | `fields` with type, required, trim, lower-case, pattern, lengths, ranges, enum values, extra `classes` | One case per class: typical valid, empty, spaces only, padded with spaces, upper-case, character not allowed, far too short or long, e-mail format errors, number errors, each enum value |
| Boundary value analysis (BVA) | `minLength`/`maxLength`, `min`/`max` (+ `step`) | min-1, min, min+1, max-1, max, max+1; trim boundaries (length before vs after trimming); with `unicode: true`, emoji at the limit |
| Decision table (DT) | `decisionTables`: conditions, rules with `when`/`then`, `impossible` rules | Full table of all combinations; one case per rule; each **gap** (no rule) and **conflict** (two rules, different outcomes) becomes a question; unreachable rules are listed |
| Pairwise (PW) | `pairwise`: parameters and values, optional `exclude` pairs | A set of rows that covers every allowed pair of values (greedy, deterministic) |
| Role matrix (ROLE) | `roles`: roles × actions, each cell `allow`, `deny` or `unknown` (+ note) | One case per cell. Deny and unknown are P1 |

Expected results for EP and BVA come from one oracle (`checkValue`) that applies the field rules in order: transform (trim, lower-case), required, length, format/pattern, range. When the spec does not say what a limit counts and the answer depends on it (an emoji is 1 character but 2 UTF-16 units), the case becomes a **question**, not a guess.

## Install

Node 22.18 or later.

```bash
cd bots/test-case-generator
npm ci
```

## Usage

```bash
node src/cli.ts <spec.yaml> [--out <dir>] [--playwright]
```

Writes `<name>.md`, `<name>.csv` (columns `id, technique, area, title, input, value, expected, valid, priority`; `valid` is `true`, `false` or `question`) and, with `--playwright`, `<name>.spec.ts` with one `test.fixme` per case.

Minimal spec:

```yaml
feature: Sign-up
idPrefix: SU
fields:
  - { name: username, type: string, required: true, trim: true, minLength: 3, maxLength: 24,
      pattern: "^[a-z0-9._]+$", invalidChar: "-", messages: { pattern: "Usernames are 3 to 24 ..." } }
decisionTables:
  - name: Outcome
    conditions: [{ name: Email given }, { name: Username taken }]
    rules:
      - { id: R1, when: { Email given: N, Username taken: N }, then: Account created }
      - { id: R2, when: { Email given: N, Username taken: Y }, then: '"That username is taken."' }
pairwise:
  - name: Environments
    parameters: { browser: [chromium, firefox, webkit], device: [phone, desktop] }
roles:
  - name: Rename
    roles: [owner, guest]
    actions: [rename]
    expect: { owner: { rename: allow }, guest: { rename: deny (assumption) } }
```

Field types: `string`, `email`, `integer`, `number`, `enum`, `boolean`. Other field keys: `label`, `fillChars` (characters used to build values), `validExample`, `lengthUnit` (`utf16` or `codepoints`), `unicode`, `classesOnly`, `priority`.

## Example output

```text
Champzz adult sign-up (/signup): 71 cases (EP 33, BVA 22, DT 7, PW 9, ROLE 0); 2 questions for the owner -> demo/output/champzz-signup
  pairwise "Sign-up environments": 9 rows instead of 36
  decision table "Sign-up outcome": 16 combinations, 2 gaps, 0 conflicts, 0 unreachable rules
Spotify playlist rename and description: 47 cases (EP 11, BVA 12, DT 0, PW 16, ROLE 8); 9 questions for the owner -> demo/output/spotify-playlist-rename
  pairwise "Rename across clients": 16 rows instead of 96
```

```text
| CHZ-SU-BVA-009 | Username | length 2 (just below minimum) | "qa" (2 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-BVA-015 | Username | length 3 after trimming, 5 before | "␣qa_␣" (5 chars) | Accepted | P2 |
```

See [demo/README.md](demo/README.md) for both demos and what they surfaced.

## Tests

```bash
npm test
npm run typecheck
```

44 unit tests in 3 files, all passing (2026-12-03). The pairwise tests check that every allowed pair is covered (with and without exclusions), not only the row count.

## Design decisions

| Decision | Why |
|---|---|
| Rules live in a spec file, not in code | The spec is reviewable by the product owner, and the same spec regenerates the same cases. |
| One oracle for all field expectations | EP and BVA can never disagree about the same value. |
| Unknowns become questions | A generator that guesses an expected result hides exactly the gaps testing should expose. The Champzz decision table found 2 such gaps; the Spotify spec produced 9 questions. |
| Single-fault assumption for fields | Champzz shows only the first validation error, so each case changes one field and keeps the others valid. |
| Greedy pairwise, deterministic | Simple to read and to verify. 3×2×2×3 gives 9 rows (the minimum for two 3-value parameters); 4×4×3×2 gives 16 (also the minimum). Larger spaces may get a few more rows than an optimal tool such as PICT. |
| Spec classes override generated classes with the same input | The spec author knows better (e.g. "empty name" is a question for Spotify, not a confident "Rejected"). |
| `test.fixme` skeletons | The file runs from day one (all skipped) and each case is visible in the report until someone implements it. |
| Deterministic only | No LLM mode: not implemented, Not run (no API key). |

## Limitations

- Pairwise is 2-way only, with pair-level exclusions; no 3-way coverage or conditional constraints.
- The e-mail check is a simplified format rule; a real validator may accept or refuse edge cases differently.
- The skeletons hold no steps. Inputs and expectations are comments.
- Decision tables need explicit conditions; the tool does not read source code. The Champzz spec was written by reading the code by hand.
- Cases are generated, not executed. Every case in the demo is Not run.
