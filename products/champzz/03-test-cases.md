# Champzz: Test cases

Every case below is traced to a risk in [`00-product-analysis.md`](00-product-analysis.md) section 7, says where it is executed, and gives its latest real result with the run that produced it ([`04-execution-log.md`](04-execution-log.md)).

Where a case is automated, the "Executed by" column names the test:

- **E2E:** the product's Playwright suite in the CHAMPZZ repo (`tests/e2e/<file>`), run on local staging. 60 tests, maintained in this programme (21 stale tests fixed, see `05-defects.md` TD-001 to TD-015).
- **pgTAP:** the product's database test suite (`supabase/tests/`), 1,142 checks, local staging.
- **Probe:** a script in this repo (`automation/probes/`), run against production with QA accounts.
- **Manual:** run by hand, with a screenshot in `evidence/`.

The legacy draft cases (TC-001 to TC-042, written before any run) are kept in [`legacy-03-test-cases.md`](legacy-03-test-cases.md); this file supersedes them.

Result values: **Pass**, **Fail** (a defect ID is linked), **Not run** (with the reason).

## 1. Authentication and accounts (R3, R6)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-001 | Each adult role signs in and out (Super Admin, Org Admin, Teacher, Parent) | P1 | E2E | `03-auth.spec.ts` (4 tests) | Pass, Run 006 |
| CHZ-TC-002 | Kid signs in with username + 4-picture PIN, and out | P1 | E2E | `03-auth.spec.ts` | Pass, Run 006 |
| CHZ-TC-003 | Kid locked after 5 wrong PINs; teacher reset lets them back in | P1 | E2E | `03-auth.spec.ts` | Pass, Run 006 |
| CHZ-TC-004 | Wrong adult password refused with a message that does not reveal whether the account exists | P1 | E2E + Probe | `03-auth.spec.ts`; live check Run 007 | Pass |
| CHZ-TC-005 | Forgot password never reveals whether an account exists | P1 | E2E | `12-password-reset.spec.ts` | Pass, Run 006 |
| CHZ-TC-006 | Password reset: link works once, old password stops working; reset page refuses without a valid link | P1 | E2E | `12-password-reset.spec.ts` (2 tests) | Pass, Run 006 |
| CHZ-TC-007 | Sign-up does not reveal whether an email is registered | P1 | Probe + Manual | `automation/probes/signup-enumeration.cjs`, production | **Fail: [CHZ-SEC-001](05-defects.md#chz-sec-001-sign-up-reveals-whether-an-email-address-is-registered)**, Run 007 |
| CHZ-TC-008 | Repeated sign-ups from one client are throttled | P2 | Probe | `automation/probes/signup-burst.cjs`, local and production | **Fail: [CHZ-SEC-003](05-defects.md#chz-sec-003-no-throttle-on-sign-up-the-username-path-bypasses-supabases-limits)**, Runs 008 and 009 |
| CHZ-TC-009 | Sign-up with an email the provider rejects explains the problem | P3 | Probe | `signup-enumeration.cjs` control case | Observation OBS-003, Run 007 |
| CHZ-TC-010 | Kid sign-out returns the kid to their club's sign-in page | P2 | E2E | `03-auth.spec.ts` | Pass, Run 006; intermittent destination logged as OBS-002 (1 of 11) |
| CHZ-TC-011 | A signed-out visitor opening any staff page is sent to sign-in and sees no data | P1 | Probe | `automation/probes/role-matrix.cjs`, 27 pages | Pass, Run 012 |

## 2. Tenant isolation and roles (R1, R2)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-020 | Users of every role in club A cannot reach club B pages | P1 | E2E | `04-isolation.spec.ts` | Pass, Run 006 |
| CHZ-TC-021 | Row-level security: no table returns another club's rows to a signed-in member (68 tables) | P1 | Probe | `tenant-isolation-reads.cjs`, production | Pass (0 cross-club rows), Run 010 |
| CHZ-TC-022 | Anonymous API callers read nothing except public pricing data | P1 | Probe | `tenant-isolation-reads.cjs` | Pass, Run 010 |
| CHZ-TC-023 | Club A admin cannot insert, update or delete club B data through the API (7 write types) | P1 | Probe | `tenant-isolation-writes.cjs` | Pass, Run 010 |
| CHZ-TC-024 | Security-definer functions refuse IDs from another club (27 functions) | P1 | Probe | `rpc-cross-club.cjs`, checksums before and after | Pass (26 of 27 refuse with `not_allowed`, no data changed); [CHZ-SEC-004](05-defects.md#chz-sec-004-approve_kid-checks-the-kids-state-before-the-callers-role) Low on `approve_kid`, Run 011 |
| CHZ-TC-025 | Role matrix: Teacher reaches the 21 staff pages but not audit, seasons, settings, team or exports | P1 | Probe | `role-matrix.cjs`, `export-access.cjs` | Pass (108 of 108 cells as expected), Run 012 |
| CHZ-TC-026 | Teacher sees no billing | P1 | E2E | `03-auth.spec.ts` | Pass, Run 006 |
| CHZ-TC-027 | A kid cannot open staff pages | P1 | E2E | `05-kids-core.spec.ts` | Pass, Run 006 |
| CHZ-TC-028 | Parents see only their own children; other parents are shut out | P1 | E2E | `08-parents.spec.ts` | Pass, Run 006 |
| CHZ-TC-029 | Only a Super Admin can open the console | P1 | E2E | `01-org-lifecycle.spec.ts` | Pass, Run 006 |
| CHZ-TC-030 | RLS policies and grants, table by table | P1 | pgTAP | `supabase/tests/` | Pass (1,142 of 1,142), Run 003 |
| CHZ-TC-031 | Parent and Kid tokens read no other club's rows (68 tables); quiz answers and PIN data hidden from both | P1 | Probe | `tenant-isolation-reads-kid-parent.cjs`, production | Pass (0 cross-club rows), Run 013 |
| CHZ-TC-032 | Kid and Parent cannot award stars, points, badges, certificates or check-ins, nor confirm the kid | P1 | Probe | `kid-self-reward.cjs`, `kid-self-reward-rerun.cjs` | Pass (all refused; Arena score clamped, points once a day), Run 013 |

## 3. Team and registration (R1, R2)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-040 | Team invite link: join, change role, remove; last Org Admin cannot be removed | P1 | E2E | `07-team-tools.spec.ts` | Pass, Run 006 |
| CHZ-TC-041 | An invite link works once only | P1 | E2E + Probe | `07-team-tools.spec.ts`; production in Run 012 | Pass |
| CHZ-TC-042 | Kid registration with the join code: active at once, "new" until a teacher confirms | P1 | E2E | `02-registration.spec.ts` | Pass, Run 006 |
| CHZ-TC-043 | A forwarded join code alone gets a stranger nothing; kid names never shown | P1 | E2E | `02-registration.spec.ts` | Pass, Run 006 |
| CHZ-TC-044 | Registration blocked at the plan's kid limit, including under simultaneous registrations | P1 | E2E | `02-registration.spec.ts` (2 tests) | Pass, Run 006 |
| CHZ-TC-045 | Regenerating the join code kills the old one | P2 | E2E | `02-registration.spec.ts` | Pass, Run 006 |
| CHZ-TC-046 | Approval mode: the kid waits until the Org Admin approves | P2 | E2E | `02-registration.spec.ts` | Pass, Run 006 |

## 4. Child safety (R4, R5, R8)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-060 | Pickup: parent sees the code, wrong code refused, right code releases | P1 | E2E | `07-team-tools.spec.ts` | Pass, Run 006 |
| CHZ-TC-061 | Pickup code cannot be used from another club | P1 | Probe | `rpc-cross-club.cjs` (`check_out_kid`, `check_out_override`) | Pass, Run 011 |
| CHZ-TC-062 | Talk to Someone: anonymous concern, urgent alert, reply, escalation | P1 | E2E | `06-class-life.spec.ts` | Pass, Run 006 |
| CHZ-TC-063 | Concerns are visible only to the staff who handle them | P1 | pgTAP + code | `supabase/tests/`; `staff_concerns` source review | Pass, Runs 003 and 011 |
| CHZ-TC-064 | Kid messages locked for new kids, open once confirmed | P1 | E2E | `06-class-life.spec.ts` | Pass, Run 006 |
| CHZ-TC-065 | My Stuff picture checked by a grown-up before parents see it | P1 | E2E | `10-delight.spec.ts` | Pass, Run 006 |
| CHZ-TC-066 | Journal stays private | P1 | E2E | `10-delight.spec.ts` | Pass, Run 006 |
| CHZ-TC-067 | Champ Buddy: needs Pro plan, club switch and parent consent; names never sent; distress never reaches the AI | P1 | E2E | `10-delight.spec.ts` (AI stand-in) | Pass, Run 006 |
| CHZ-TC-068 | Switching Champ Buddy on without the Pro plan does not unlock it | P2 | Probe + code | `privilege-escalation.cjs`; `ai_status()` source | Pass, Run 010 |
| CHZ-TC-069 | Digital Bank: staff files stay with staff, shared files reach families | P2 | E2E | `11-parity.spec.ts` | Pass, Run 006 |
| CHZ-TC-070 | Storage buckets: private uploads cannot be opened by URL without permission | P1 | Not run | Buckets empty on production; to run on local staging | Not run |

## 5. Payments and billing (R7)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-080 | Sign up → trial → paid by hosted checkout and redirect | P1 | E2E | `01-org-lifecycle.spec.ts` | Pass, Run 006 |
| CHZ-TC-081 | Webhook alone activates; repeat delivery applied once; forged hash refused | P1 | E2E | `01-org-lifecycle.spec.ts` | Pass, Run 006 |
| CHZ-TC-082 | Webhook with a mismatched amount does not activate | P1 | E2E | `01-org-lifecycle.spec.ts` | Pass, Run 006 |
| CHZ-TC-083 | Offline payment: Super Admin "Mark as paid" | P1 | E2E | `01-org-lifecycle.spec.ts` | Pass, Run 006 |
| CHZ-TC-084 | Production webhook refuses forged and missing signatures | P1 | Probe | curl, Run 007 | Pass (401 and 401) |
| CHZ-TC-085 | An Org Admin cannot extend its own period, fake a payment, change its status or mark its club as demo | P1 | Probe | `privilege-escalation.cjs` | Pass (all refused), Run 010 |
| CHZ-TC-086 | Unpaid club: active → grace → read-only; data kept, writes blocked | P1 | E2E | `99-expiry.spec.ts` | Pass, Run 006 |
| CHZ-TC-087 | Test-only hooks are disabled in production | P1 | Probe | curl `/api/test/lifecycle`, Run 007 | Pass (404) |

## 6. Kids' experience and class life

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-100 | Daily visit, points, streak, Welcome trophy, teacher star, Shining Star | P2 | E2E | `05-kids-core.spec.ts` | Pass, Run 006 |
| CHZ-TC-101 | Hall of Champs: own club only, new kids hidden until confirmed | P1 | E2E | `05-kids-core.spec.ts` | Pass, Run 006 |
| CHZ-TC-102 | My Champ saves; locked extras stay locked | P3 | E2E | `05-kids-core.spec.ts` | Pass, Run 006 |
| CHZ-TC-103 | Little Champs mode follows the class age band | P3 | E2E | `05-kids-core.spec.ts` | Pass, Run 006 |
| CHZ-TC-104 | Lesson and assignment: kid hands in, teacher marks, points; events reach the parent | P2 | E2E | `06-class-life.spec.ts` | Pass, Run 006 |
| CHZ-TC-105 | Road to Champ quiz host: rules, five tiers, Half Time, scoring, history | P2 | E2E | `09-games.spec.ts` | Pass, Run 006 |
| CHZ-TC-106 | Road to Champ offline: result waits on the device, then uploads | P2 | E2E | `09-games.spec.ts` | Pass, Run 006 |
| CHZ-TC-107 | Training Ground checked by the server; points once a day; Arena points capped | P2 | E2E | `09-games.spec.ts` | Pass, Run 006 |
| CHZ-TC-108 | Every Arena game loads and plays; faith mode decides content | P2 | E2E | `09-games.spec.ts` (2 tests) | Pass, Run 006 |
| CHZ-TC-109 | Faith Quest, reading plan certificate, record-a-verse with a teacher star | P3 | E2E | `10-delight.spec.ts`, `11-parity.spec.ts` | Pass, Run 006 |
| CHZ-TC-110 | Seasonal trophy (Christmas Cup 2026) appears only in its season | P3 | pgTAP + E2E | `09_delight`, `05-kids-core.spec.ts` | Pass, Runs 003 and 006 |
| CHZ-TC-111 | Parents: Take-Home card, progress page, weekly report | P2 | E2E | `08-parents.spec.ts` | Pass, Run 006 |

## 7. Staff tools

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-120 | Certificates, seasons, insights, search and CSV export | P2 | E2E | `07-team-tools.spec.ts` | Pass, Run 006 |
| CHZ-TC-121 | CSV export neutralises spreadsheet formulas in names | P2 | Code review | `export/[kind]/route.ts` `cell()` | Pass, Run 012 |
| CHZ-TC-122 | Club settings: motto, colour, faith mode, checked logo upload | P2 | E2E | `07-team-tools.spec.ts` | Pass, Run 006 |
| CHZ-TC-123 | Clubhouse posts: published news public, drafts not; private club shows no posts | P2 | E2E + pgTAP | `11-parity.spec.ts`, `10_parity` | Pass, Runs 003 and 006 |

## 8. Public site and non-functional (R9)

| ID | Title | Pri | Level | Executed by | Latest result |
|---|---|---|---|---|---|
| CHZ-TC-140 | 6 public pages load, fit a phone, images load, wording rules hold | P2 | E2E | `00-public-site.spec.ts` (6 tests) | Pass, Run 006 |
| CHZ-TC-141 | Prices come from the database (Starter, Basic, Pro, Network; live NGN prices) | P2 | E2E | `00-public-site.spec.ts` (2 tests) | Pass, Run 006 |
| CHZ-TC-142 | Footer and header navigation; phone header keeps sign-in and start on screen | P3 | E2E | `00-public-site.spec.ts` (2 tests) | Pass, Run 006 |
| CHZ-TC-143 | Security headers on production | P2 | Probe | curl, Run 007 | **Fail: [CHZ-SEC-002](05-defects.md#chz-sec-002-no-content-security-policy-header)** (no CSP; others present) |
| CHZ-TC-144 | Public pages meet performance and accessibility budgets | P2 | Lighthouse, axe | See [`08-performance-accessibility.md`](08-performance-accessibility.md) | See file |
| CHZ-TC-145 | Public pages hold up under light load (10 virtual users, 1 minute) | P3 | k6 | See [`08-performance-accessibility.md`](08-performance-accessibility.md) | See file |

## Coverage summary

| Area | Cases | Pass | Fail | Not run |
|---|---|---|---|---|
| Authentication and accounts | 11 | 8 | 2 | 0 (1 observation) |
| Tenant isolation and roles | 13 | 13 | 0 | 0 |
| Team and registration | 7 | 7 | 0 | 0 |
| Child safety | 11 | 10 | 0 | 1 |
| Payments and billing | 8 | 8 | 0 | 0 |
| Kids' experience and class life | 12 | 12 | 0 | 0 |
| Staff tools | 4 | 4 | 0 | 0 |
| Public site and non-functional | 6 | 3 | 1 | 2 (pending Lighthouse, axe and k6 runs, file 08) |
| **Total** | **72** | **65** | **3** | **3** (plus 1 observation) |

CHZ-TC-024 is counted as Pass because no cross-club data was read or changed; the Low finding it raised (CHZ-SEC-004) is tracked in `05-defects.md`.
