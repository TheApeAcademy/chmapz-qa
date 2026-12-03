# Champzz: Test plan

Approach and reasoning: [`01-test-strategy.md`](01-test-strategy.md). The older draft plan is kept in [`legacy-02-test-plan.md`](legacy-02-test-plan.md).

## 1. Identification

| Field | Value |
|---|---|
| Product | Champzz, https://champzz.vercel.app |
| Build under test | CHAMPZZ repo, branch `claude/test-account-setup-docs-nhallb`, commit `6a21775` (production build) for staging; production as deployed on 2026-12-03 (migrations up to `20261203154907`) |
| Test window | 2026-12-03 |
| Tester | Joshua Bankole |

## 2. Scope

**In scope:** authentication for all five roles; tenant isolation and role permissions at page, API and database-function level; registration and team invites; pickup and the child-safety features (concerns, journal, uploads, messages, Champ Buddy); payments and the club lifecycle; kids' features and staff tools; public pages; security headers; performance and accessibility of public pages.

**Out of scope:** real money payments; real AI calls; email deliverability; load above 10 virtual users; native apps (there are none).

## 3. Test items and coverage

72 test cases in [`03-test-cases.md`](03-test-cases.md), grouped by risk. 60 product E2E tests and 1,142 pgTAP checks back them on staging; 13 probe scripts in `automation/probes/` back them on production.

## 4. Schedule (as executed)

| Run | Time (UTC) | What | Where |
|---|---|---|---|
| 001 | 16:25 | pgTAP baseline | Staging |
| 002 | 16:28 (reruns to 16:50) | E2E baseline, triage of 14 failures | Staging |
| 003 | 17:32 | pgTAP after test maintenance | Staging |
| 004–005 | 17:33–17:44 | E2E after maintenance passes | Staging |
| 006 | 17:53 | E2E clean full run | Staging |
| 007 | 17:49–17:56 | Live checks: headers, test hook, webhook, sign-up enumeration | Production |
| 008 | 18:04–18:36 | Sign-up throttling rehearsal | Staging |
| 009 | 18:40–18:46 | Sign-up burst (approved), cleanup | Production |
| 010 | 18:46–18:59 | Tenant isolation reads, writes, billing escalation | Production |
| 011 | 19:02–19:06 | Database functions across clubs | Production |
| 012 | 22:08–22:20 | Role matrix, exports | Production |
| 013 | 22:47–22:55 | Parent and Kid tokens: reads, self-reward attempts | Production |

## 5. Entry criteria

| Criterion | Met |
|---|---|
| Staging builds from the repo's migrations and the app starts | Yes |
| Product's own suites run (even if failing) | Yes, Runs 001 and 002 |
| Network access to production from the test machine | Yes, from 17:25 UTC |
| Owner approval for accounts, load and cleanup on production | Yes, 2026-12-03 |

## 6. Exit criteria

| Criterion | Status |
|---|---|
| All P1 cases executed | Met, except CHZ-TC-070 (storage, no data on production yet) |
| No open Critical or High product defects | Met: 3 Medium, 1 Low open |
| Product suites green on the build under test | Met: 1,142/1,142 pgTAP, 60/60 E2E |
| Every Fail has a defect report with evidence | Met |
| Test summary report written | [`09-test-summary-report.md`](09-test-summary-report.md) |

## 7. Suspension and resumption

Testing on production stops at once if a probe changes data it should not (detected by the before/after checksums) or if a real user's data is touched. It resumes after the change is reverted and the cause understood. This was not triggered.

## 8. Test accounts on production

| Account | Role | Club | Created | Status |
|---|---|---|---|---|
| 35 × `qa_live_burst_*` | none (sign-up only) | none | 18:40 UTC | Deleted 18:46 UTC |
| `qa_iso_admin_a` | Org Admin | QA Isolation Club A (`qa-isolation-a`) | 18:46 UTC | Kept for regression |
| `qa_iso_admin_b` | Org Admin | QA Isolation Club B (`qa-isolation-b`) | 18:46 UTC | Kept for regression |
| `qa_iso_teacher_a` | Teacher | QA Isolation Club A | 22:08 UTC | Kept for regression |
| `qa_iso_parent_a` | Parent | QA Isolation Club A | 22:47 UTC | Kept for regression |
| kid `shining-star-44` | Kid | QA Isolation Club A | 22:47 UTC | Kept for regression |

Passwords are kept outside the repository. The QA clubs are on the Starter trial and are not listed publicly.

## 9. Risks to the testing itself

| Risk | Mitigation |
|---|---|
| Production has no rows for some features (concerns, uploads), so those cannot be probed there | Covered by pgTAP and E2E on staging; listed as Not run where relevant |
| Container restarts stop Docker and running probes | Evidence written to disk as each run ends; database state checked after restarts (Run 008 completed through a restart) |
| Tests drift from the product again | A CI workflow that runs the suites on every push is being added (`.github/workflows/`); until it has run on GitHub this risk stays open |
