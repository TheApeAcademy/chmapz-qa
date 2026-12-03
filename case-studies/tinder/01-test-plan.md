# Test Plan: Tinder case study

Format: IEEE 829 sections, kept practical. Plan ID: TIN-TP-01. Version 1 (2026-12-03).

## 1. Introduction and objective
Show careful manual QA on a consumer app where testing can affect other real people. Focus on the owner's own profile, settings, safety features and privacy, with explicit stop points. Learning and portfolio project.

## 2. Test items
| Item | Version |
|------|---------|
| Tinder app on the owner's phone | Record app version and OS per run |
| Tinder web version (owner's browser), only for TIN-TC-031 | Record browser version |

## 3. Features to be tested
Session; profile editing (bio, photos, job/school, interests, preview, age field); discovery settings (distance, age range, visibility); safety (photo verification info, Safety Centre, report flow to the last step, unmatch/block menu to confirmation, block contacts); notifications; privacy (consent, data request, location permission); localisation (Spanish UI, euro prices); accessibility (font scaling, screen reader); offline and network loss; paid-feature upsells without buying; account settings (view, delete/pause discoverability).

## 4. Features not to be tested
- Anything that affects another real user beyond normal use: test messages, non-genuine reports or blocks, mass swiping, Super Likes for testing.
- Purchases, subscriptions, refunds.
- Creating extra or fake accounts, location spoofing.
- Automation, scraping, security testing, load.
- Actually deleting the account.

## 5. Approach
| Level | How | Where |
|-------|-----|-------|
| Business context | Trust and safety drive priorities | `00-market-analysis.md` |
| Manual scripted | 36 cases with backups and stop points; 6 marked (CAUTION) | `02-test-cases.md`, `execution.csv` |
| Exploratory | 4 time-boxed charters on the own profile and settings | `03-exploratory-charter.md` |
| Techniques | Boundary values (bio limit, age 18, distance), state transitions (visible/hidden, verified), error guessing (network loss on save, denied permissions), consistency (app vs web) | per case |

## 6. Item pass/fail criteria
Pass when actual equals expected. A limit enforced as the app states is a Pass. Invalid when the precondition cannot be met (e.g. no current match for TIN-TC-016, paid tier for TIN-TC-032). Blocked when a feature is not offered in Spain or on this app version.

## 7. Entry and exit criteria
| Entry | Exit |
|-------|------|
| Profile backed up (screenshots of text and photo order); app version recorded; cases with (CAUTION) re-read | All P1 executed; P2 executed or reason recorded; every Fail written up; profile restored; no report, unmatch, block or message sent for testing; summary written |

## 8. Suspension and resumption
Stop if an action reached another user by mistake (a message, report, like that was not intended): record it honestly, undo if the app allows (e.g. unmatch is not reversible, so do not trigger it), and resume only after reviewing the case steps. Also suspend on forced updates or account warnings.

## 9. Deliverables
Market analysis, this plan, test cases, `execution.csv`, exploratory session sheets, findings, summary report, `LEARN.md`.

## 10. Environment
| Element | Detail |
|---------|--------|
| Device | Owner's own phone (record model, OS, app version) |
| Account | Owner's own account (record Free or paid tier) |
| Location | Owner's real location; no spoofing |
| Languages | Español and English (device language) |
| Network | Wi-Fi, mobile data, airplane mode |
| Assistive tech | TalkBack or VoiceOver; system font scaling |

## 11. Responsibilities
| Role | Who |
|------|-----|
| Design and documentation | Joshua Bankole |
| Execution and evidence | Joshua Bankole (owner) |

## 12. Schedule
| Block | Time |
|-------|------|
| Profile and discovery (TIN-TC-001 to 012, 036) | 60 min |
| Safety, privacy, notifications (013 to 022) | 45 min |
| Localisation, accessibility, network, session, paywall, account (023 to 035) | 60 min |
| Charters | 4 x 30 min |
| Summary | 30 min |

## 13. Risks and contingencies
| Risk | Mitigation |
|------|-----------|
| A test action reaches a real person | Stop points in every (CAUTION) case; no messages; screen reader used only on cards the owner would act on anyway |
| Other users' data in evidence | Never commit screenshots that show other people; blur or crop |
| Profile left in a bad state | Back up before, restore after, checklist in `04-execution-template.md` |
| Feature differences by region/version/A-B test | Record version and date; mark Blocked if not offered |
| Account flagged for unusual activity | Normal pace, no rapid repeated edits; stop on any warning |

## 14. Approvals
Owner sign-off: ______________________ Date: __________

## 15. Decisions
- Report/unmatch/delete stop at the confirmation step.
- Limits are recorded as observed values instead of hard-coded expectations, because they change between versions.
