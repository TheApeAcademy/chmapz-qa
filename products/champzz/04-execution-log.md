# Champzz: Execution log

Each run records date, build, environment, result and evidence. Results are copied from tool output, never summarised upward.

## Run 001: Database security and business-rule suite (pgTAP), baseline

| Field | Value |
|---|---|
| Date | 2026-12-03 16:25 UTC |
| Build | CHAMPZZ `b49f153` (main, 2026-12-03) |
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
| Build | CHAMPZZ `b49f153`, production build (`next build`, exit 0) |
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
| Build | CHAMPZZ branch `claude/test-account-setup-docs-nhallb`, test changes in commit `7ada69d` |
| Environment | Local staging (same stack as Run 001) |
| Result | 12 files, 1,142 checks, **1,142 passed, 0 failed** (adds "a private club shows no posts on its public page") |
| Evidence | [evidence/2026-12-03-pgtap-local-run3.log](evidence/2026-12-03-pgtap-local-run3.log) |

## Run 004 and 005: E2E after first maintenance pass

| Run | Time (UTC) | Result | Notes |
|---|---|---|---|
| 004 | 17:33 | 54 passed, 6 failed | Lifecycle tests still assumed new clubs start pending; Clubhouse test still used a private club; kid sign-out landed on the club page (Run 002 had seen `/login?kid=1`) |
| 005 | 17:44 | 57 passed, 3 failed | The 3 failures were ENV-002 (my payment stand-in address lacked `/v3`). Rerun of `01-org-lifecycle.spec.ts` after the fix: **5 of 5 passed** |

Kid sign-out probe (17:47 UTC): a temporary spec signed a kid in and out 10 times (`--repeat-each=10`). All 10 landed on `/k/<club>`. Across all runs, 1 of 11 observed sign-outs landed on `/login?kid=1`, only inside a full-suite run. Logged as OBS-002 (intermittent).

## Run 006: E2E clean full run (headline result)

| Field | Value |
|---|---|
| Date | 2026-12-03 17:53 UTC |
| Build | CHAMPZZ `6a21775` (production build) |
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
