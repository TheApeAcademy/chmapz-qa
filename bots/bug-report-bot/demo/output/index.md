# Defect reports

Source: [2026-12-03-e2e-local.json](../../../../products/champzz/evidence/2026-12-03-e2e-local.json). Run started 2026-12-03T16:28:03.285Z.

Tests: 46 passed, 14 failed, 0 flaky, 0 skipped.

14 failed tests grouped into 10 reports by error signature.

| ID | Suggested severity | Occurrences | Title | Hints |
|---|---|---|---|---|
| [BUG-001](BUG-001.md) | Low | 1 | [00-public-site] the logo reads CHAMPZZ, never just CHAMP: expected "CHAMPZZ", got "Champzz" | case-only |
| [BUG-002](BUG-002.md) | High | 4 | [01-org-lifecycle and 3 more] sign up -> pending -> active by online payment (hosted checkout and redirect): getByLabel('Email') matched more than one element | ambiguous-locator |
| [BUG-003](BUG-003.md) | Critical | 2 | [03-auth and 1 more] Kid signs in with username + picture PIN and out: expected /\/k\/club-a28e0e97$/, got "http://localhost:3000/login?kid=1" | navigation |
| [BUG-004](BUG-004.md) | High | 1 | [03-auth] Wrong adult password is refused: expected "That email and password do not match.", got "That username/email and password do not match." | wording |
| [BUG-005](BUG-005.md) | Medium | 1 | [05-kids-core] daily visit, points, streak, Welcome trophy, teacher star, Shining Star: expected "1", got "2" | count |
| [BUG-006](BUG-006.md) | Medium | 1 | [05-kids-core] Little Champs mode follows the class age band: expected "little", got "" | missing-content |
| [BUG-007](BUG-007.md) | High | 1 | [07-team-tools] team: invite link, join, change role, remove; links work once: timed out waiting for getByRole('button', { name: 'Sign out' }) | timeout-waiting |
| [BUG-008](BUG-008.md) | Medium | 1 | [07-team-tools] club settings: motto, colour, faith mode and a checked logo upload: getByText('Where every kid is a champ') matched more than one element | ambiguous-locator |
| [BUG-009](BUG-009.md) | Critical | 1 | [10-delight] Champ Buddy: Pro plan, club switch and parent consent; names never sent; distress never reaches the AI: expected "Rainbows happen when sunlight ... | missing-content |
| [BUG-010](BUG-010.md) | High | 1 | [11-parity] Clubhouse posts: published news is public, drafts are not: expected "Fun day this Saturday", got element(s) not found | missing-content |

Severity is a suggestion from the rules file; a person sets the final severity, priority and defect type at triage.
