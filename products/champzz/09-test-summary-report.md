# Champzz: Test summary report

| Field | Value |
|---|---|
| Product | Champzz, multi-tenant platform for kids' clubs and children's ministries (https://champzz.vercel.app) |
| Test window | 2026-12-03 |
| Tester | Joshua Bankole |
| Builds | Staging: CHAMPZZ `c2f4a73`; production as deployed on 2026-12-03 |
| Detailed records | Plan [`02`](02-test-plan.md), cases [`03`](03-test-cases.md), execution log [`04`](04-execution-log.md) (Runs 001–013), defects [`05`](05-defects.md), API [`06`](06-api-testing.md), security [`07`](07-security-assessment.md), accessibility [`08`](08-performance-accessibility.md) |

## 1. Recommendation

**Fit for continued use with fixes scheduled.** No Critical or High defects. The core risk for a children's platform (one club seeing another club's data) was tested at every layer on production, with every role, and held. Four Medium defects should be fixed in the next release, sign-up throttling first.

## 2. Results

| Measure | Result |
|---|---|
| Test cases | 72: **65 Pass, 4 Fail, 2 Not run**, 1 observation |
| Product database suite (pgTAP) | **1,142 of 1,142** (after maintenance; baseline 1,134 of 1,141) |
| Product end-to-end suite (Playwright) | **60 of 60** (after maintenance; baseline 46 of 60) |
| Stale tests repaired | 21 failures triaged into 15 test defects (TD-001 to TD-015) and 1 environment defect (ENV-001); 0 were product bugs |
| Production security probes | 13 scripts, Runs 007–013 |
| Accessibility (axe, 9 public pages) | 6 Pass, 3 Fail |

### Isolation and permissions on production (the headline)

| Check | Scale | Result |
|---|---|---|
| Rows readable from another club | 68 tables × 5 callers (anonymous, 2 Org Admins, Parent, Kid) | **0** |
| Cross-club writes | 14 valid attempts (admin and anonymous) | All refused or 0 rows changed |
| Database functions with another club's IDs | 27 functions | 26 refused, 1 information leak (Low), 0 data changes |
| Page access by role | 27 pages × 4 callers = 108 checks | 108 as specified |
| Billing escalation by an Org Admin | 7 attempts | All refused (1 allowed by design) |
| Unearned rewards by a Kid or Parent | 22 attempts | All refused; game scores clamped |

## 3. Defects

| ID | Title | Severity | Status |
|---|---|---|---|
| CHZ-SEC-003 | No sign-up throttle; 35 accounts in 260 s on production | Medium | Open |
| CHZ-SEC-001 | Sign-up reveals whether an email is registered | Medium | Open |
| CHZ-SEC-002 | No Content-Security-Policy header | Medium | Open |
| CHZ-A11Y-001 | 3 public pages fail WCAG 2.1 AA checks (contrast, ARIA list, keyboard scroll) | Medium | Open |
| CHZ-SEC-004 | `approve_kid` checks state before role (information leak) | Low | Open |

Also recorded: 15 test defects (TD-001 to TD-015, all fixed), 2 environment defects (fixed), 3 owner queries (closed), 1 UX observation (OBS-003), and 1 withdrawn observation (OBS-002, a misreading corrected the same day).

## 4. Not tested, and residual risk

| Item | Risk if left |
|---|---|
| Storage buckets by direct URL (no objects on production yet) | Medium: private child uploads; covered only by staging E2E |
| Lighthouse performance, k6 load | Low–Medium: mobile users on slow networks (R9) |
| Real payments and real AI calls | Low: covered by stand-ins plus live negative checks |
| CI on every push | Green on main, run 47284185858: Playwright 146 passed and 22 skipped, Selenium 16 of 18 with 2 skipped (no QA credentials in CI), bot unit tests passed |

## 5. Lessons

1. A red suite is not a bug count. All 21 first-day failures were stale tests; triage before reporting.
2. Test each enforcement layer on its own. Pages, RLS and security-definer functions can each fail while the others hold.
3. Status codes lie with Supabase: 200 can mean "0 rows changed". Count rows and compare checksums.
4. Read the failing line, not the test title. OBS-002 was withdrawn after re-reading the raw report.
