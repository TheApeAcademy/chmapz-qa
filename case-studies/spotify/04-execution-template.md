# Execution Template: Spotify

Record results in `execution.csv` (one row per test case; opens in Excel or Google Sheets). Keep `02-test-cases.md` as the design. Copy the final Actual/Result/Date/Device values back into `02-test-cases.md` when a session ends, so both match.

## 1. Before a session
| Check | Done |
|-------|------|
| Phone and laptop charged, app updated (record versions) | |
| Account: own Premium account, logged in | |
| Language set as the case needs (English or Español) | |
| Screen recorder / screenshot shortcut ready | |
| `evidence/` folder open | |

## 2. Session header (fill once per session, paste at the bottom of this file)
| Field | Value |
|-------|-------|
| Session ID | SP-RUN-__ |
| Date | YYYY-MM-DD |
| Tester | Joshua Bankole |
| Device(s) + OS | e.g. Pixel 7, Android 15 / Windows 11 laptop |
| App version(s) | Settings > About |
| Plan | Premium |
| Language | English / Español |
| Network | Wi-Fi / mobile data |
| Cases in this session | SP-TC-___ to SP-TC-___ |

## 3. How to fill each row in `execution.csv`
| Column | What to write |
|--------|---------------|
| Actual | What really happened, in one or two sentences. Facts, not opinions |
| Result | `Pass`, `Fail`, `Blocked`, `Invalid` or `Not run` (definitions below) |
| Date | YYYY-MM-DD |
| Device | Model of the device used for this case |
| OS / app version | e.g. Android 15 / 9.0.x |
| Language | EN or ES |
| Evidence | File name(s) in `evidence/` |
| Defect ID | SP-BUG-### if the case failed (see `05-findings.md`) |
| Notes | Anything else worth knowing (retries, timing, odd behaviour that is not a fail) |

## 4. Result definitions
| Result | Meaning |
|--------|---------|
| Pass | Actual matches Expected |
| Fail | Actual differs from Expected in a way that is not a documented business rule. Raise a finding |
| Blocked | Could not run for a reason outside the case (app outage, endpoint not available, device missing) |
| Invalid | Precondition cannot be met on this account (e.g. Free-plan case on Premium) or the case is wrong. Fix or retire the case |
| Not run | Not attempted yet |

## 5. Evidence naming
`evidence/<TestID>_<yyyymmdd>_<short-desc>.png`, for example `evidence/SP-TC-032_20261205_name-101-chars.png`. Videos: `.mp4`, same pattern. Before saving, crop or blur email addresses, payment details, other people's names and notifications.

## 6. Session log
| Session ID | Date | Device(s) | Cases run | Pass | Fail | Blocked | Invalid | Notes |
|------------|------|-----------|-----------|------|------|---------|---------|-------|
| SP-RUN-01 | 2026-12-02 | Phone + laptop (versions not recorded) | SP-TC-001 to 017 | 14 | 0 | 0 | 3 | SP-TC-012 reported later; 002/006/007 reclassified Invalid by owner |
| | | | | | | | | |
