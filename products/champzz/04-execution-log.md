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

Failures, pending triage (product defect or out-of-date test):

| File | Check | Expected | Actual | First read |
|---|---|---|---|---|
| 03_lifecycle | 1 "a new org starts pending" | pending | active | Likely test out of date after the "simple doors" change. Confirm intended behaviour |
| 03_lifecycle | 3 "no join code while pending" | 0 | 1 | Same cause as above |
| 03_lifecycle | 5 "pending org cannot make a join code" | exception P0001 | no exception | Same cause, or a real gap if "pending" still exists as a state |
| 08_games | 5 "a kid sees the default pack names" | 2 | 13 | Content migration added packs; test count out of date |
| 08_games | 7 "staff can read the default packs to host" | 60 | 581 | Same cause |
| 09_delight | 1 "a faith-mode kid sees all four default quests" | 4 | 15 | Same cause |
| 10_parity | 3 "the public Clubhouse shows published posts only" | {"Fun day on Saturday"} | NULL | **Possible product defect**: the published post is not returned at all |

Note: the product's own launch report (2026-11-26) recorded 1,041 of 1,041 passing. The suite has since grown by 100 checks and 7 now fail on the current main branch.
