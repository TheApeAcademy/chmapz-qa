# QA bots

Two small command-line tools, each doing one job in the software testing life cycle (STLC). Both are TypeScript on Node 22.18+ (run directly, no build step), tested with Vitest, deterministic and offline: same input, same output, no API keys.

| Bot | STLC phase | Input | Output | Unit tests |
|---|---|---|---|---|
| [test-case-generator](test-case-generator/) | Test design | Feature spec (YAML/JSON): fields, rules, roles | Test cases by equivalence partitioning, boundary values, decision tables, pairwise, role matrix, as Markdown + CSV + Playwright `test.fixme` skeletons | 44 passing |
| [bug-report-bot](bug-report-bot/) | Defect reporting | Playwright JSON report | One defect report per distinct failure (Markdown + GitHub issue JSON), duplicates grouped, severity suggested by rules | 60 passing |

Test counts are from `npm test` in each folder on 2026-12-03.

## Demos (real input, real output)

- **test-case-generator**: Champzz sign-up (rules read from the CHAMPZZ `signUpSchema`) gives 71 cases, and its decision table finds 2 combinations the code does not specify. The Spotify playlist rename (100/300-character limits confirmed by the owner) gives 47 manual cases and 9 questions for the owner. See [test-case-generator/demo](test-case-generator/demo/README.md).
- **bug-report-bot**: Champzz Run 002 (14 failures) becomes 10 reports, which matches the 10 root causes in the manual triage. Severity matched in 3 of 9 rated reports and was higher in the other 6. See [bug-report-bot/demo](bug-report-bot/demo/README.md).

## Run

```bash
cd bots/<bot>
npm ci
npm test
npm run demo
```

CI: [.github/workflows/bots-unit-tests.yml](../.github/workflows/bots-unit-tests.yml) runs typecheck and unit tests for both bots on every push and pull request that touches `bots/`. Not run yet (the workflow runs once the branch is pushed).
