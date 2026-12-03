# Test Plan: Spotify (case study)

Format: IEEE 829 sections, kept practical. Plan ID: SP-TP-01. Version 2 (2026-12-03). Version 1 was `docs/02-test-plan.md` (moved here).

## 1. Introduction and objective
Practise end-to-end QA on a product I do not own: market analysis, requirements, manual test cases, exploratory testing, API automation, defect reporting and a summary report. Learning and portfolio project; Champzz remains the main project.

## 2. Test items
| Item | Version |
|------|---------|
| Spotify mobile app (owner's phone) | Record app version and OS per run in `execution.csv` |
| Spotify desktop app / web player (owner's laptop) | Record per run |
| Spotify Web API (owner's developer app) | v1 endpoints as documented at run date |

## 3. Features to be tested
Search, playback, queue, playlists (incl. name/description boundaries), devices and Connect, network loss, offline downloads (Premium), audio quality settings, localisation (English/Spanish), accessibility (TalkBack/VoiceOver, font scaling, keyboard), privacy settings (private session, social sharing, data page), sharing links, sync, session. Web API: token, search, catalogue lookups, errors, market, pagination, rate-limit handling.

## 4. Features not to be tested (out of scope)
- Anything outside normal use of the owner's own account.
- Automation of the apps, web player or login; scraping; security testing; load testing; fake or extra accounts.
- Free-plan behaviour (account is Premium). Free-plan cases stay in the suite as Invalid with the reason.
- Payments and plan changes.
- Security issues: only through Spotify's official bug bounty program and its scope.

## 5. Approach
| Level | How | Where |
|-------|-----|-------|
| Business context | Market analysis drives risk and priority | `00-market-analysis.md` |
| Requirements | SP-REQ IDs from observation and docs | `docs/01-requirements.md` |
| Manual scripted | 38 cases, each linked to a requirement; executed by the owner | `02-test-cases.md`, `execution.csv` |
| Exploratory | Time-boxed charters with session sheets | `03-exploratory-charter.md` |
| API automation | Playwright request context, Client Credentials, catalogue only | `automation/playwright/tests/api/spotify/`, `docs/05-api-test-notes.md` |
| Techniques | Boundary values (100/300 caps), equivalence classes (search input), state transitions (play/pause/offline), error guessing (network drops) | per case |

## 6. Item pass/fail criteria
- A case passes when the actual result matches the expected result on the stated device and plan.
- A plan limit that is enforced as described is a Pass.
- Invalid: precondition cannot be met (for example Free plan on a Premium account).
- Blocked: cannot run because of something outside the tester's control (for example API endpoint not available to the app).

## 7. Entry and exit criteria
| Entry | Exit |
|-------|------|
| Test cases reviewed; devices charged and updated; app version recorded; evidence folder ready; for API: `.env` filled | All P1 cases executed; P2 executed or a reason recorded; every Fail has a finding in `05-findings.md`; API suite run once with credentials; summary report written |

## 8. Suspension and resumption
Suspend if the account is at risk (unexpected logout loops, payment prompts), if the app forces an update mid-session (record the new version, restart the session), or if the API returns repeated 429. Resume after the cause is cleared and note it in the execution log.

## 9. Deliverables
Market analysis, requirements, test plan, test cases, `execution.csv`, exploratory session sheets, findings, API suite and run evidence, summary report, `LEARN.md`.

## 10. Environment
| Element | Detail |
|---------|--------|
| Devices | Owner's own phone and laptop (record model, OS, app version) |
| Account | Owner's own Premium account. No other accounts |
| Network | Home Wi-Fi, mobile data, airplane mode |
| Languages | English and Spanish (Español, España) |
| Assistive tech | TalkBack (Android) or VoiceOver (iOS); system font scaling |
| API | Owner's developer app; credentials in `case-studies/spotify/.env` (git-ignored) |

## 11. Responsibilities
| Role | Who |
|------|-----|
| Test design, API suite, docs | Joshua Bankole |
| Manual execution and evidence | Joshua Bankole (owner) |

## 12. Schedule (time boxes)
| Block | Time |
|-------|------|
| Execute SP-TC-018 to 038 | 2 sessions of 60 min |
| Exploratory charters | 4 x 30-45 min |
| API first run + fix assertions | 30 min |
| Summary report | 30 min |

## 13. Risks and contingencies
| Risk | Mitigation |
|------|-----------|
| Plan rules mistaken for bugs | Check the plan page first; classify as business rule |
| Premium account cannot exercise Free cases | Mark Invalid with reason; do not create extra accounts |
| Developer app limits or endpoint restrictions | Record 403 as Blocked; adjust inventory |
| Spotify changes behaviour over time | Date every result; retest before quoting |
| Device-specific results | Record device, OS and app version for every run |
| Secrets leak | `.env` only, `git check-ignore` before commit, rotate if exposed |

## 14. Approvals
Owner sign-off: ______________________ Date: __________

## 15. Decisions
- Version 1 of this plan and the test cases moved from `docs/` to the case-study root to match the Amazon and Tinder packs.
- Premium confirmed by the owner, so new cases focus on Premium features.
