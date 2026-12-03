# Case Studies: Spotify, Amazon, Tinder

Structured QA on three well-known products I do not own. Each case study shows the full process: business analysis, test plan, test cases, exploratory charters, execution records, findings and a summary report.

## Rules for all three
- Manual testing only, as a normal user, on my own accounts and devices. No automation against their sites or apps, no scraping, no security testing, no extra or fake accounts.
- The only automation is against Spotify's official Web API, with my own developer app.
- Results are recorded only after I execute a case. Nothing is filled in in advance.
- Security issues, if noticed in normal use, go only to each company's official reporting channel.

## Status (2026-12-03)
| Case study | Manual cases | Executed by owner | API tests | Exploratory charters | Status |
|------------|--------------|-------------------|-----------|----------------------|--------|
| [Spotify](spotify/) | 38 (SP-TC-001 to 038) | 17 (14 Pass, 3 Invalid, 0 Fail) | 22 written: 4 offline pass, 18 Not run (waiting for developer app credentials) | 5 designed, 0 run | Partly executed |
| [Amazon (amazon.es)](amazon/) | 39 (AMZ-TC-001 to 039) | 0 | n/a (no automation allowed) | 4 designed, 0 run | Designed, pending owner execution |
| [Tinder](tinder/) | 36 (TIN-TC-001 to 036) | 0 | n/a (no automation allowed) | 4 designed, 0 run | Designed, pending owner execution |

## What each folder contains
| File | Content |
|------|---------|
| `00-market-analysis.md` | Product, business model, personas, competitors, market position, quality risks mapped to test cases, sources to check |
| `01-test-plan.md` | IEEE 829-style plan: scope, approach, environment (own devices and accounts), entry/exit criteria, risks |
| `02-test-cases.md` | Manual cases with preconditions, steps, expected result, priority, and Actual / Result / Date / Device columns |
| `03-exploratory-charter.md` | Time-boxed charters and a blank session sheet |
| `04-execution-template.md` + `execution.csv` | How to record a session; the CSV the owner fills in |
| `05-findings.md` | Defect log, defect template, evidence instructions |
| `06-test-summary-report.md` | Summary report (skeleton until executed) |
| `LEARN.md` | 10 interview questions with answers |
| `evidence/` | Screenshots, recordings, run outputs |

Spotify also has `docs/01-requirements.md` (SP-REQ IDs) and `docs/05-api-test-notes.md` (API suite, credentials setup, run log).

## Spotify Web API suite
```bash
npx playwright test --project=spotify-api --reporter=list
```
Code: `automation/playwright/tests/api/spotify/`. Without `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` in `case-studies/spotify/.env`, the live tests skip with "Not run: waiting for the owner's developer app credentials". Setup steps: `spotify/docs/05-api-test-notes.md`.

## Why these three
| Product | What it exercises |
|---------|-------------------|
| Spotify | Media playback, offline, cross-device sync, freemium rules, a public REST API |
| Amazon | E-commerce money flows (price, cart, checkout), search and filters, returns, privacy |
| Tinder | Trust and safety, privacy of sensitive data, testing without affecting other real users |
