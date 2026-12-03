# Execution Template: Amazon (amazon.es)

Record results in `execution.csv` (one row per test case; opens in Excel or Google Sheets). `02-test-cases.md` stays the design; copy final Actual/Result/Date/Device back into it at the end of each session.
Status: **pending owner execution**. No results recorded yet.

## 1. Before a session
| Check | Done |
|-------|------|
| Device charged, app/browser updated (record versions) | |
| Account: own amazon.es account, logged in (record Prime yes/no) | |
| No order can be placed by mistake: 1-Click / Buy Now not used | |
| Your Orders checked and noted before the session | |
| Language set as the case needs (English or Español) | |
| Screenshot / screen-record shortcut ready; `evidence/` open | |

## 2. Session header (copy once per session to the log below)
| Field | Value |
|-------|-------|
| Session ID | AMZ-RUN-__ |
| Date | YYYY-MM-DD |
| Tester | Joshua Bankole |
| Device(s) + OS | |
| Amazon Shopping app version / browser version | |
| Prime yes/no | |
| Language | English / Español |
| Network | Wi-Fi / mobile data |
| Cases in this session | AMZ-TC-___ to AMZ-TC-___ |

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
| Defect ID | AMZ-BUG-### if the case failed (see `05-findings.md`) |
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
`evidence/<TestID>_<yyyymmdd>_<short-desc>.png`, for example `evidence/AMZ-TC-014_20261205_checkout-summary.png`. Videos: `.mp4`, same pattern.
Before committing, crop or blur addresses, email, phone, card digits, order numbers and names of other people.

## 6. After a session
| Check | Done |
|-------|------|
| Your Orders checked: no new order created | |
| `execution.csv` saved; results copied into `02-test-cases.md` | |
| New findings written up in `05-findings.md` | |

## 7. Session log
| Session ID | Date | Device(s) | Cases run | Pass | Fail | Blocked | Invalid | Notes |
|------------|------|-----------|-----------|------|------|---------|---------|-------|
| | | | | | | | | |
