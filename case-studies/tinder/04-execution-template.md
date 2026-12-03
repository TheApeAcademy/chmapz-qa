# Execution Template: Tinder

Record results in `execution.csv` (one row per test case; opens in Excel or Google Sheets). `02-test-cases.md` stays the design; copy final Actual/Result/Date/Device back into it at the end of each session.
Status: **pending owner execution**. No results recorded yet.

## 1. Before a session
| Check | Done |
|-------|------|
| Device charged, app/browser updated (record versions) | |
| Account: own Tinder account on own phone | |
| Profile text and photo order backed up (screenshots) | |
| Notifications from matches silenced if screen recording | |
| Language set as the case needs (English or Español) | |
| Screenshot / screen-record shortcut ready; `evidence/` open | |

## 2. Session header (copy once per session to the log below)
| Field | Value |
|-------|-------|
| Session ID | TIN-RUN-__ |
| Date | YYYY-MM-DD |
| Tester | Joshua Bankole |
| Device(s) + OS | |
| Tinder app version | |
| Free / paid tier | |
| Language | English / Español |
| Network | Wi-Fi / mobile data |
| Cases in this session | TIN-TC-___ to TIN-TC-___ |

## 3. How to fill each row in `execution.csv`
| Column | What to write |
|--------|---------------|
| Actual | What really happened, one or two factual sentences |
| Result | `Pass`, `Fail`, `Blocked`, `Invalid` or `Not run` |
| Date | YYYY-MM-DD |
| Device | Device model used for this case |
| OS / app version | e.g. iOS 18.x / app 15.x |
| Language | EN or ES |
| Evidence | File name(s) in `evidence/` |
| Defect ID | TIN-BUG-### if the case failed (see `05-findings.md`) |
| Notes | Retries, timing, observations that are not failures |

## 4. Result definitions
| Result | Meaning |
|--------|---------|
| Pass | Actual matches Expected |
| Fail | Actual differs from Expected and it is not a documented business rule. Raise a finding |
| Blocked | Could not run for a reason outside the case (outage, feature not offered in Spain) |
| Invalid | Precondition cannot be met on this account, or the case is wrong. Fix or retire the case |
| Not run | Not attempted yet |

## 5. Evidence naming and privacy
`evidence/<TestID>_<yyyymmdd>_<short-desc>.png`, for example `evidence/TIN-TC-002_20261205_bio-limit.png`. Videos: `.mp4`, same pattern.
Before committing, crop or blur other people's names, photos, messages and profile details (never commit another user's data), plus your own phone number and email.

## 6. After a session
| Check | Done |
|-------|------|
| Profile restored to its original text and photo order | |
| `execution.csv` saved; results copied into `02-test-cases.md` | |
| New findings written up in `05-findings.md` | |

## 7. Session log
| Session ID | Date | Device(s) | Cases run | Pass | Fail | Blocked | Invalid | Notes |
|------------|------|-----------|-----------|------|------|---------|---------|-------|
| | | | | | | | | |
