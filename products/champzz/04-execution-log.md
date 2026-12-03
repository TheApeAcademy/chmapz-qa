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
