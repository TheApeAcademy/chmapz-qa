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
