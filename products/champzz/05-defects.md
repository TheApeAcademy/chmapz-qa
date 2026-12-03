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

| TD-008 | E2E logo test expects "CHAMPZZ" | 00-public-site | Wordmark changed 2026-11-27 | Low | P3 | Open |
| TD-009 | Sign-up locator `getByLabel('Email')` is ambiguous | 01-org-lifecycle (4 tests) | Second, optional email field added | **High** | P1 | Open |
| TD-010 | Kid sign-out expected to return to the club page | 03-auth, 04-isolation | Single sign-in page | **High** | P1 | Open |
| TD-011 | Wrong-password message wording | 03-auth | Username sign-in added | Low | P2 | Open |
| TD-012 | Little Champs attribute read from `main` | 05-kids-core | Attribute moved to wrapper | Low | P3 | Open |
| TD-013 | Sign-out helper assumes a button on every page | 07-team-tools | Invite page has no sign-out | Medium | P2 | Open |
| TD-014 | Motto locator not exact | 07-team-tools | Motto shown twice | Low | P3 | Open |

| TD-015 | Trophy count test fails in December 2026 | 05-kids-core | Christmas Cup 2026 is awarded for any visit in December 2026 (migration `kids_core`). Test was calendar-dependent | Medium | P2 | Open |

TD-009 and TD-010 are High: they stop the payment, webhook and cross-club isolation tests before their security assertions run.

TD-003 and TD-007 are Medium: while they fail, a real regression in "pending clubs cannot issue join codes" or "drafts stay hidden on the public page" would go unnoticed.

## Environment defects

| ID | Title | Status |
|---|---|---|
| ENV-001 | Local AI stand-in address not set in the QA environment (my configuration) | Fixed 2026-12-03, Champ Buddy test passed on rerun |

## Queries to the product owner

| ID | Question | Raised |
|---|---|---|
| Q-001 | After one visit a new kid holds 2 trophies (test expects 1). Is a second trophy on day one intended? | 2026-12-03. **Closed 2026-12-03**: owner expects one trophy, the next on another achievement. Investigation (local database, kid Ada) showed the two trophies are `welcome` and `christmas_cup_2026`; the second is the seasonal December 2026 trophy, which is another achievement. Product correct. Reclassified as TD-015 |

## Observations (not defects)

| ID | Observation | Suggested priority |
|---|---|---|
| OBS-001 | A signed-in adult on the team invite page (`/join/<token>`) has no way to sign out or switch account | P3 |

## Product defects

None confirmed yet.
