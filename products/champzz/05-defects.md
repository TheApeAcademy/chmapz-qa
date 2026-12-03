# Champzz: Defects

Severity and priority definitions: [docs/severity-priority.md](../../docs/severity-priority.md). Product defects are mirrored as GitHub Issues; test defects are tracked here only.

## Test defects

All found in Run 001 (pgTAP, local staging, 2026-12-03). Evidence: [evidence/2026-12-03-pgtap-local.log](evidence/2026-12-03-pgtap-local.log).

| ID | Title | Test | Root cause | Severity | Priority | Status |
|---|---|---|---|---|---|---|
| TD-001 | Lifecycle test expects new clubs to start `pending` | 03_lifecycle #1 | 14-day trial (`simple_doors`) makes new clubs `active` | Low | P2 | Open |
| TD-002 | Lifecycle test expects no join code for a new club | 03_lifecycle #3 | Same as TD-001 | Low | P2 | Open |
| TD-003 | Lifecycle test for "pending club cannot make a join code" can no longer reach its precondition | 03_lifecycle #5 | Same as TD-001. The rule itself is now untested: the test must create a pending club directly | Medium | P2 | Open |
| TD-004 | Games test hard-codes 2 default packs | 08_games #5 | `cct_content` added packs | Low | P3 | Open |
| TD-005 | Games test hard-codes 60 default questions | 08_games #7 | Same as TD-004 | Low | P3 | Open |
| TD-006 | Faith Quest test hard-codes 4 default quests | 09_delight #1 | `cct_content` added Genesis lessons as quests | Low | P3 | Open |
| TD-007 | Clubhouse test never makes the club public | 10_parity #3 | `simple_doors` made clubs private by default and hid posts of unlisted clubs | Medium | P2 | Open |

TD-003 and TD-007 are Medium: while they fail, a real regression in "pending clubs cannot issue join codes" or "drafts stay hidden on the public page" would go unnoticed.

## Product defects

None confirmed yet.
