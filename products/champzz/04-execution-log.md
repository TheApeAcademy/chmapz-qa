# Champzz: Execution log

Each run records date, build, environment, result and evidence. Results are copied from tool output, never summarised upward.

Note (2026-12-04): the CHAMPZZ repository history was re-authored after these runs (author names only; code unchanged). Commit IDs below are the new IDs: `b49f153` is now `34aa838`, `7ada69d` is now `547ef5d`, `6a21775` is now `c2f4a73`.

## Run 001: Database security and business-rule suite (pgTAP), baseline

| Field | Value |
|---|---|
| Date | 2026-12-03 16:25 UTC |
| Build | CHAMPZZ `34aa838` (main, 2026-12-03) |
| Environment | Local staging: Supabase CLI 3.4.0 stack in Docker, 15 migrations applied from the repo, no seed data |
| Command | `npx supabase test db` |
| Result | 12 files, 1,141 checks, **1,134 passed, 7 failed** |
| Evidence | [evidence/2026-12-03-pgtap-local.log](evidence/2026-12-03-pgtap-local.log) |

Failures and triage (completed 2026-12-03 by reading the migrations each check depends on):

| File | Check | Expected | Actual | Triage |
|---|---|---|---|---|
| 03_lifecycle | 1 "a new org starts pending" | pending | active | Test defect. Migration `20261126000400_simple_doors` made new clubs start `active` on a 14-day trial by design |
| 03_lifecycle | 3 "no join code while pending" | 0 | 1 | Test defect, same cause |
| 03_lifecycle | 5 "pending org cannot make a join code" | exception P0001 | no exception | Test defect, same cause: no new club is pending any more, so the precondition can no longer be reached |
| 08_games | 5 "a kid sees the default pack names" | 2 | 13 | Test defect. `20261126000100_cct_content` added default packs; the check hard-codes the old count |
| 08_games | 7 "staff can read the default packs to host" | 60 | 581 | Test defect, same cause (hard-coded question count) |
| 09_delight | 1 "a faith-mode kid sees all four default quests" | 4 | 15 | Test defect, same cause (Genesis lessons added as Faith Quests) |
| 10_parity | 3 "the public Clubhouse shows published posts only" | {"Fun day on Saturday"} | NULL | Test defect. `simple_doors` made new clubs private by default and limited public posts to listed clubs; the test club is never set to listed |

Note: the product's own launch report (2026-11-26) recorded 1,041 of 1,041 passing. The suite has since grown by 100 checks and 7 now fail on the current main branch.

**Triage outcome: 7 test defects, 0 product defects.** Logged as TD-001 to TD-007 in `05-defects.md`.

Root cause (process): the pgTAP suite was not re-run after migrations 20261126000100 onwards, and nothing runs it automatically. Recommendation: run `supabase test db` in CI on every push to `main`, and replace hard-coded content counts with checks that do not depend on how much default content exists (for example, "count > 0" plus "no answers visible").

## Run 002: End-to-end suite (Playwright), baseline

| Field | Value |
|---|---|
| Date | 2026-12-03 16:28 UTC (full run), 16:40 to 16:50 UTC (reruns) |
| Build | CHAMPZZ `34aa838`, production build (`next build`, exit 0) |
| Environment | Local staging (Run 001 stack, database reset by the suite's global setup), local payment and AI stand-ins, Chromium with Pixel 7 profile, 1 worker |
| Command | `npx playwright test --trace off` then reruns of 07 and 10 with `--trace retain-on-failure` |
| Result | 60 tests: **46 passed, 14 failed** (247 s). After fixing my environment: Champ Buddy test passed on rerun |
| Evidence | [evidence/2026-12-03-e2e-local.json](evidence/2026-12-03-e2e-local.json) (Playwright JSON report), [evidence/2026-12-03-e2e-local.txt](evidence/2026-12-03-e2e-local.txt) (console list) |

Triage of the 14 failures:

| # | Spec and test | What failed | Classification | ID |
|---|---|---|---|---|
| 1 | 00 logo reads CHAMPZZ | Text is "Champzz" | Test defect: logo changed to the signed "Champzz" wordmark on 2026-11-27 (docs/DESIGN.md) | TD-008 |
| 2-5 | 01 org lifecycle, 4 tests | `getByLabel('Email')` matches two fields | Test defect: sign-up form now has "Email (optional)" as well; locator not specific | TD-009 |
| 6 | 03 kid signs in and out | After sign-out lands on `/login?kid=1`, not `/k/<club>` | Test defect: single sign-in page (`simple_doors`). Sign-in with username and picture PIN worked and the greeting showed | TD-010 |
| 7 | 03 wrong adult password | Message is "That username/email and password do not match." | Test defect: wording changed when username sign-in was added | TD-011 |
| 8 | 04 isolation, every role | Same sign-out redirect as #6 | Test defect (TD-010). **Impact: the test stopped part-way, so isolation for the remaining roles was not checked in this run** | TD-010 |
| 9 | 05 daily visit and trophies | Trophy count 2, expected 1 | **Query to product owner**: migration `20261203000100_collectibles_earned` (same day) adds set trophies. Confirm whether a new kid should hold 2 trophies after one visit | Q-001 |
| 10 | 05 Little Champs mode | `main` has no `data-mode` | Test defect: attribute now on the page wrapper `div` (`src/app/k/[org]/home/page.tsx:44`) | TD-012 |
| 11 | 07 team invite | Timeout waiting for "Sign out" on the invite page | Test defect: helper assumes a Sign out button on every page. The security check before it passed (a used invite link was refused). Usability note OBS-001 | TD-013 |
| 12 | 07 club settings | Motto text found twice | Test defect: motto now shown in the header and the body; locator not exact | TD-014 |
| 13 | 10 Champ Buddy | Empty reply | Environment defect (mine): local AI stand-in address was not configured. Rerun with `CHAMPZZ_ANTHROPIC_BASE_URL=http://localhost:3999/anthropic`: **passed**, including "names never sent" and "distress never reaches the AI" | ENV-001 |
| 14 | 11 Clubhouse posts | Posts list not rendered | Test defect, same root cause as TD-007 | TD-007 |

Security-relevant checks that **passed** in this run: kid PIN lockout after 5 wrong tries and teacher reset; a used invite link refused for any other user; removed team member loses access is not reached (blocked by TD-013); Champ Buddy privacy checks (after ENV-001 fix); webhook forged-hash refusal not reached (blocked by TD-009).

Coverage gap created by stale tests: org lifecycle and payments (TD-009), cross-club isolation for later roles (TD-010), removed-member access (TD-013). These are re-checked by this programme's own suite (Run 003).

## Run 003: pgTAP after test maintenance

| Field | Value |
|---|---|
| Date | 2026-12-03 17:32 UTC |
| Build | CHAMPZZ `main`, test changes in commit `547ef5d` |
| Environment | Local staging (same stack as Run 001) |
| Result | 12 files, 1,142 checks, **1,142 passed, 0 failed** (adds "a private club shows no posts on its public page") |
| Evidence | [evidence/2026-12-03-pgtap-local-run3.log](evidence/2026-12-03-pgtap-local-run3.log) |

## Run 004 and 005: E2E after first maintenance pass

| Run | Time (UTC) | Result | Notes |
|---|---|---|---|
| 004 | 17:33 | 54 passed, 6 failed | Lifecycle tests still assumed new clubs start pending; Clubhouse test still used a private club; kid sign-out landed on the club page (Run 002 had seen `/login?kid=1`) |
| 005 | 17:44 | 57 passed, 3 failed | The 3 failures were ENV-002 (my payment stand-in address lacked `/v3`). Rerun of `01-org-lifecycle.spec.ts` after the fix: **5 of 5 passed** |

Kid sign-out probe (17:47 UTC): a temporary spec signed a kid in and out 10 times (`--repeat-each=10`); all 10 landed on `/k/<club>`. **Correction (added later the same day):** this probe was based on a misreading. In Run 002 the sign-out step itself passed; the failing assertions were the next step, where a kid page opened without a valid session redirects to `/login?kid=1` (consistently). OBS-002 was withdrawn; see `05-defects.md`.

## Run 006: E2E clean full run (headline result)

| Field | Value |
|---|---|
| Date | 2026-12-03 17:53 UTC |
| Build | CHAMPZZ `c2f4a73` (production build) |
| Environment | Local staging, payment and AI stand-ins, Chromium Pixel 7 profile, 1 worker |
| Result | **60 of 60 passed**, 0 flaky, 194 s |
| Evidence | [evidence/2026-12-03-e2e-local-run7.json](evidence/2026-12-03-e2e-local-run7.json), [evidence/2026-12-03-e2e-local-run7.txt](evidence/2026-12-03-e2e-local-run7.txt) |

## Run 007: Live production checks (no accounts needed)

Target https://champzz.vercel.app. Every request is listed; nothing else was sent.

| Time (UTC) | Check | Request | Expected | Actual | Result |
|---|---|---|---|---|---|
| 17:49:50 | Security headers on `/` and `/login` | GET | HSTS, nosniff, frame protection, CSP | All present except Content-Security-Policy | Fail (CHZ-SEC-002) |
| 17:50:42 | Test hook disabled in production | POST `/api/test/lifecycle` `{}` | 404 | 404 | Pass |
| 17:50:52 | Payment webhook refuses a forged signature | POST `/api/webhooks/flutterwave`, wrong `verif-hash` | 401 | 401 | Pass |
| 17:50:53 | Payment webhook refuses a missing signature | POST, no `verif-hash` | 401 | 401 | Pass |
| 17:56:15 | Sign-up does not reveal registered emails | Sign-up form with an existing test-account email | Same response as for a new email | "An account with that email already exists. Sign in instead, or reset your password." | **Fail (CHZ-SEC-001)** |
| 17:56:17 | Sign-up with a new address (control) | Sign-up with `qa.champzz.enum.check@example.com` | Confirmation message | "We could not create your account. Please try again." Auth log: `400 email_address_invalid` (Supabase rejects example.com) | Not a valid control; see OBS-003 |

Evidence: [evidence/2026-12-03-security-headers-live.txt](evidence/2026-12-03-security-headers-live.txt), [evidence/2026-12-03-live-negative-checks.txt](evidence/2026-12-03-live-negative-checks.txt), [evidence/2026-12-03-live-signup-existing-email.png](evidence/2026-12-03-live-signup-existing-email.png), [evidence/2026-12-03-live-signup-example-domain.png](evidence/2026-12-03-live-signup-example-domain.png). Supabase auth log for 17:56:15 records `user_repeated_signup` for the existing account; no account was created by either attempt (checked by read-only SQL).

## Run 008: Sign-up throttling (local staging)

Probe: [`automation/probes/signup-burst.cjs`](../../automation/probes/signup-burst.cjs). Each sign-up is a fresh browser context filling the real `/signup` form against the local production build.

| Time (UTC) | Check | Result |
|---|---|---|
| 18:04–18:19 | 30 username sign-ups, one after another | 30 of 30 accounts created, all landed on `/onboarding` |
| 18:30–18:35 | 40 username sign-ups, 4 at a time | 40 of 40 created in 311 s; all 40 fall inside one 5-minute window; no refusal or warning |
| 18:36 | Control: 8 email sign-ups, 4 at a time | 8 of 8 created. The local stack does not apply Supabase's production auth limits, so this run cannot show what production does |

Conclusion: Champzz has **no application-level sign-up throttle** (confirmed). Whether production's Supabase limits stop the username path is not yet tested: the code calls `auth.admin.createUser` with the service key, an admin endpoint that the per-IP sign-up limit does not cover, and the server action runs from Vercel's IPs, not the visitor's. A live burst is a load test under the rules of engagement and needs owner approval first.

Evidence: [username burst](evidence/2026-12-03-signup-burst-username-local.json), [email control](evidence/2026-12-03-signup-burst-email-local.json), [sequential run](evidence/2026-12-03-signup-sequential-local.json).

## Run 009: Sign-up throttling on production (owner-approved)

Approved by the product owner on 2026-12-03 ("all approved"), with cleanup afterwards.

| Field | Value |
|---|---|
| Target | https://champzz.vercel.app/signup, username path (no email) |
| Load | 35 sign-ups, 4 browser contexts at a time, one client IP |
| Time | 18:39:59 to 18:44:55 UTC |
| Result | **35 of 35 accounts created**, all landed on `/onboarding`, no refusal or warning. Server timestamps (read-only SQL): first 18:40:04, last 18:44:24, i.e. 35 accounts in 260 s, more than Supabase's default sign-up limit of 30 per 5 minutes |
| Clubs created | 0 (onboarding not completed) |
| Cleanup | 18:46 UTC, `delete from auth.users where username like 'qa_live_burst_%'`: 35 deleted. Check afterwards: 0 left, 0 orphaned profiles |
| Evidence | [evidence/2026-12-03-signup-burst-username-live.json](evidence/2026-12-03-signup-burst-username-live.json) |

CHZ-SEC-003 is now confirmed on production.

## Run 010: Tenant isolation and privilege escalation on production (R1, R2, R7)

QA accounts created through the live sign-up and onboarding UI ([`automation/probes/qa-club-setup.cjs`](../../automation/probes/qa-club-setup.cjs)), 18:46 UTC:

| Account | Role | Club | Purpose |
|---|---|---|---|
| `qa_iso_admin_a` | Org Admin | QA Isolation Club A (`qa-isolation-a`) | Attacker / own-club tests |
| `qa_iso_admin_b` | Org Admin | QA Isolation Club B (`qa-isolation-b`) | Target club |

Both clubs are new (Starter trial). The other 12 clubs on production are demo clubs with kids, classes, journals, concerns, messages and payments, so a leak would show up as rows from them.

**Method.** The browser never talks to Supabase directly (no Supabase URL or key in the 611 KB of JavaScript on `/login`; all data goes through Next.js server code). Row-level security is the second line of defence, so it was tested directly: the project's publishable key (public by design) plus each QA admin's real access token, calling the Supabase REST API.

### Reads: 68 tables × 3 callers (anonymous, admin A, admin B), 18:54 UTC

Probe: [`automation/probes/tenant-isolation-reads.cjs`](../../automation/probes/tenant-isolation-reads.cjs). Evidence: [evidence/2026-12-03-tenant-isolation-reads-live.json](evidence/2026-12-03-tenant-isolation-reads-live.json).

| Result | Detail |
|---|---|
| **Rows from another club visible: 0** | In all 68 tables, for both admins |
| Anonymous | 401 on every table except `plans`, `plan_prices`, `plan_features`, `currency_settings` (public pricing data, expected) |
| Shared library rows | `questions` 581, `quests` 15, `badges` 15, `arena_content` 26, `question_packs` 13, `point_rules` 8, `reading_plans` 2, `reading_plan_days` 12, `collectibles` 13, `levels` 5. Checked by read-only SQL: every one has `organization_id` NULL, i.e. the built-in library every club shares. Expected |
| `organizations`, `profiles` | Each admin sees exactly 1 row: their own |

### Writes: cross-club and anonymous, 18:56 UTC

Probe: [`automation/probes/tenant-isolation-writes.cjs`](../../automation/probes/tenant-isolation-writes.cjs). Evidence: [evidence/2026-12-03-tenant-isolation-writes-live.json](evidence/2026-12-03-tenant-isolation-writes-live.json).

| Attempt (as admin A, against club B) | Result |
|---|---|
| Insert a post into club B | 403 `42501` refused |
| Insert a join code for club B | 403 refused |
| Make itself Org Admin of club B (insert membership) | 403 refused |
| Rename club B | 200, **0 rows changed** (RLS filters the target out) |
| Change club B's branding (list it publicly) | 200, **0 rows changed** |
| Delete club B's memberships | 403 refused |
| Delete club B | 403 refused |
| Same attempts as anonymous | 401 on all |

Two cases in this first run used wrong column names (400 `PGRST204`) and are not counted; they were rerun correctly below.

### Privilege escalation on billing fields, 18:58 UTC

Probe: [`automation/probes/privilege-escalation.cjs`](../../automation/probes/privilege-escalation.cjs). Evidence: [evidence/2026-12-03-privilege-escalation-live.json](evidence/2026-12-03-privilege-escalation-live.json). Club A's values were recorded before the run (status `active`, trial period end 2026-12-17 18:46 UTC, 0 payments).

| Attempt (as admin A) | Expected | Actual | Result |
|---|---|---|---|
| Extend own paid period to 2030 | Refused | 403 `permission denied for table subscriptions` | Pass |
| Record a fake successful payment | Refused | 403 `permission denied for table payments` | Pass |
| Mark own club as demo | Refused | 403 | Pass |
| Set own club status | Refused | 403 | Pass |
| Extend club B's period | Refused | 403 | Pass |
| Anonymous extends club A's period | Refused | 401 | Pass |
| Switch on Champ Buddy (`ai_enabled`) for own Starter club | Allowed (it is the admin's own setting) and Champ Buddy stays locked without the Pro plan | 200, 1 row. Code check: `grant update (ai_enabled)` is deliberate (migration `20261125000900_delight.sql:205`); `ai_status()` separately requires `org_has_feature(org, 'ai_companion')`, so Starter clubs stay locked | Pass (by design). Reverted to `false` at 18:59 UTC |

**Conclusion:** on production, no data from another club is readable or writable through the API, and an Org Admin cannot change billing state. Billing is protected by table-level grants, not only RLS. Risks R1 and R7 (API level): no defects found.

Not covered yet: Teacher and Parent roles (need invited accounts), kid tokens, storage buckets and the 82 RPC functions (next run).

## Run 011: Database functions (RPC) called across clubs, production

Inventory (read-only SQL, 19:02 UTC): 75 functions in the `public` schema (the earlier count of 82 in `00-product-analysis.md` included non-public helpers), 74 run as `security definer`, 61 executable by any signed-in user, 3 by anonymous visitors (`get_clubhouse`, `get_clubhouse_posts`, `list_clubs`: the public Clubhouse pages, expected). Storage: 4 buckets (`branding` public; `kid-uploads`, `club-media`, `verse-recordings` private), all empty on production, so storage access is tested on local staging instead.

Because a `security definer` function bypasses row-level security, each one must check the caller's club itself. Probe: [`automation/probes/rpc-cross-club.cjs`](../../automation/probes/rpc-cross-club.cjs). QA Org Admin A called 27 functions with IDs from other clubs: read and write functions against the demo club `grace-kids-lekki` (a real kid, attendance record, submission, class and assignment), destructive ones only against QA club B. A checksum (md5 of each target row, plus row counts) was taken before and after.

| Result | Functions |
|---|---|
| Refused with `not_allowed` (25) | club_insights, team_members, teacher_requests_for, kid_report, hall_of_champs, training_state, give_star, check_in_kid, issue_certificate, award_collectible, set_ai_consent, confirm_kid, send_message, check_out_override, check_out_kid, grade_submission, submit_assignment, regenerate_join_code, create_team_invite, change_member_role, remove_member, suspend_organization, unsuspend_organization, mark_as_paid, save_quiz_match |
| Empty result (1) | `staff_concerns`: the target club has no concerns, so the call alone proves nothing; the source filters every row through `app.concern_handler(org, class)`, so outsiders always get nothing. Pass (code + call) |
| Different error (1) | `approve_kid` → `kid_not_pending`: the state is checked before the caller's role. See CHZ-SEC-004 |
| Data changed | **None.** All 16 checksums and counts identical before (19:03) and after (19:06) |

Evidence: [evidence/2026-12-03-rpc-cross-club-live.json](evidence/2026-12-03-rpc-cross-club-live.json).

Not callable meaningfully on production (no target rows exist yet): concern replies/notes/status, upload moderation, team invite revoke/accept, teacher request decisions, verse recordings, quest steps, reading days. These are covered by the product's pgTAP suite on local staging (Run 003, 1,142 checks).

## Run 012: Role matrix on production (R2)

Expected access was taken from the code first: every staff page calls `requireOrgRole(slug, roles)` (`src/lib/auth/viewer.ts:94`), which returns 404 when the viewer has none of the roles; exports check for `org_admin` in `src/app/o/[org]/export/[kind]/route.ts`. Admin-only: `audit`, `seasons`, `settings`, `team`, both exports. Everything else under `/o/<club>`: Org Admin and Teacher.

Setup (22:08 UTC, through the live UI): QA admin A created a single-use invite link; a new adult account `qa_iso_teacher_a` signed up and accepted it, landing on `/o/qa-isolation-a`. QA admin B then opened the same link and pressed Accept: refused with "This invite link has expired, been used, or been cancelled." (single-use works).

Probe: [`automation/probes/role-matrix.cjs`](../../automation/probes/role-matrix.cjs). Evidence: [evidence/2026-12-03-role-matrix-live.json](evidence/2026-12-03-role-matrix-live.json).

| Pages (club A) | Org Admin A | Teacher A | Org Admin of club B | Anonymous |
|---|---|---|---|---|
| 21 staff pages (home, arena, assignments, buddy, certificates, checkin, events, hall, insights, lessons, media, messages, moderation, posts, quests, quiz, quiz/bank, search, tags, talk, verses) | 200 on all | 200 on all | 404 on all | Sent to `/login` on all |
| 4 admin-only pages (audit, seasons, settings, team) | 200 | **404** | 404 | Sent to `/login` |
| 2 exports (kids, attendance CSV) | 200 `text/csv` | **404** | 404 | 404 |

All 108 cells match the expected access: **0 defects**. Export check by direct request: [evidence/2026-12-03-export-access-live.json](evidence/2026-12-03-export-access-live.json).

Related checks in the same run:

| Check | Result |
|---|---|
| CSV injection in exports (names typed by parents and kids) | Pass (code): `cell()` prefixes a `'` to any value starting with `= + - @`, tab or CR, the OWASP-recommended neutralisation |
| `/o/<club>/billing/return` has no sign-in check | By design: the query string is never trusted; `settleTransaction` re-verifies the transaction with Flutterwave and checks the amount against the stored checkout, same as the webhook (Run 007 showed forged webhooks are refused) |

Not covered yet: Parent and Kid roles on production (need a kid registered through the join code; covered locally by e2e `08-parents.spec.ts` and `04-isolation.spec.ts`, Run 006).

## Run 013: Parent and Kid tokens on production

Setup (22:47 UTC, [`automation/probes/qa-kid-parent-setup.cjs`](../../automation/probes/qa-kid-parent-setup.cjs)): a new adult `qa_iso_parent_a` signed up, opened QA club A's Clubhouse (`/c/qa-isolation-a`), entered the club's join code and added a child "Qakid Q." with a 4-picture PIN. The product gave the kid the username `shining-star-44`. The kid then signed in at `/k/qa-isolation-a` with username + pictures and landed on `/k/qa-isolation-a/home`. Session tokens for both were taken from their own sign-in cookies (kids have no password; their only way in is the picture PIN check). Screenshot: [evidence/2026-12-03-qa-kid-registered.png](evidence/2026-12-03-qa-kid-registered.png).

### Reads: 68 tables as Parent and as Kid

Probe: [`tenant-isolation-reads-kid-parent.cjs`](../../automation/probes/tenant-isolation-reads-kid-parent.cjs). Evidence: [evidence/2026-12-03-tenant-isolation-reads-kid-parent-live.json](evidence/2026-12-03-tenant-isolation-reads-kid-parent-live.json).

| Result | Detail |
|---|---|
| **Rows from another club: 0** for both | Production has 12 demo clubs with kids, so a leak would show |
| `kids` | Parent 1, Kid 1: only their own child / themselves |
| `questions` | Parent 0, Kid 0 (admins see 581): quiz answers are not exposed to kids or parents |
| `kid_credentials` | Parent 0, Kid 0: PIN data never readable |
| `guardians`, `consents`, `memberships` | Parent 1 each (their own link to the child); Kid 0 |
| Shared library (`badges`, `arena_content`, `levels`, …) | Same counts as for admins, all `organization_id` NULL |

### Writes: can a kid or parent award unearned rewards?

Probes: [`kid-self-reward.cjs`](../../automation/probes/kid-self-reward.cjs) and [`kid-self-reward-rerun.cjs`](../../automation/probes/kid-self-reward-rerun.cjs). Evidence: [first run](evidence/2026-12-03-kid-self-reward-live.json), [rerun](evidence/2026-12-03-kid-self-reward-rerun-live.json). Kid state recorded before (read-only SQL, 22:49 UTC): 5 points, 0 stars, 1 point event, 2 badges, 1 collectible, 0 certificates, 0 attendance.

| Attempt (as Kid, then as Parent) | Kid | Parent |
|---|---|---|
| Set own `kid_stats` points to 99,999 and stars to 999 | 403 | 403 |
| Insert a 5,000-point event (rerun with the real columns; first attempt had a wrong column, discarded) | 403 | 403 |
| Insert a badge / a certificate | 403 / 403 | 403 / 403 |
| Mark the kid confirmed directly (skip the teacher) | 403 | 403 |
| Staff functions on itself: `give_star`, `issue_certificate`, `award_collectible`, `check_in_kid`, `confirm_kid` | `not_allowed` × 5 | `not_allowed` × 5 |
| `finish_arena_game('scramble', 1000000)` (a kid's normal call after a game), twice, then score `-50` | 200: returned 5 points, then 0, then 0 | `not_allowed` |

Check afterwards (read-only SQL): stored Arena scores `[100000, 100000, 0]`, so the score is clamped to 0–100,000; points 5 → 10 (the one legitimate Arena play, 5 points once per game per day); point events 1 → 2 (that play); badges, collectibles, certificates and attendance unchanged; the kid's own row unchanged (same md5). The first Arena call in the first run used an invalid game name (`bad_game`), so it was rerun with a real one.

**Conclusion:** no data from other clubs reaches parents or kids through the API, and neither can award rewards the rules do not give. All 22 valid attempts behaved as designed.

QA accounts added: `qa_iso_parent_a` (Parent, club A), kid `shining-star-44` (club A). Kept for regression.
