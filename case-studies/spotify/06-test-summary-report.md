# Test Summary Report: Spotify (case study)

Status: **Partial skeleton.** Sections with numbers use only results recorded by the owner or produced by a real run. Everything else is "Pending owner execution".
Report ID: SP-TSR-01 | Plan: `01-test-plan.md` (SP-TP-01) | Period: 2026-12-02 to ____

## 1. Summary
- Manual: 17 of 38 cases executed by the owner on a Premium account. 14 Pass, 0 Fail, 3 Invalid (Free-plan precondition). No defects.
- API: suite of 22 tests written. 4 offline helper tests pass; 18 live tests not run (waiting for the owner's developer app credentials).
- Exploratory: 5 charters designed, 0 sessions run.
- Recommendation: pending (complete after SP-TC-018 to 038 and the first API run).

## 2. Variances from the plan
- Account is Premium, so Free-plan cases SP-TC-002, 006, 007 are Invalid (owner decision). SP-TC-003 and 005 under review (see `02-test-cases.md`).
- Device OS and app versions were not recorded for the 2026-12-02 run.

## 3. Manual results
| Range | Total | Pass | Fail | Blocked | Invalid | Not run |
|-------|-------|------|------|---------|---------|---------|
| SP-TC-001 to 017 | 17 | 14 | 0 | 0 | 3 | 0 |
| SP-TC-018 to 038 | 21 | | | | | 21 |
| **All** | **38** | **14** | **0** | **0** | **3** | **21** |

By area (fill after execution):
| Area | Executed | Pass | Fail | Notes |
|------|----------|------|------|-------|
| Playback / queue / devices | | | | |
| Playlists | | | | |
| Offline (Premium) | | | | |
| Localisation (ES) | | | | |
| Accessibility | | | | |
| Privacy | | | | |

## 4. API results
| Date | With credentials | Passed | Failed | Skipped | Evidence |
|------|------------------|--------|--------|---------|----------|
| 2026-12-03 | No | 4 (offline) | 0 | 18 | `evidence/2026-12-03-api-run-no-credentials.json` |
| | Yes | | | | |

## 5. Exploratory sessions
| Charter | Run? | Time | Bugs | Key notes |
|---------|------|------|------|-----------|
| SP-EX1 to SP-EX5 | Pending owner execution | | | |

## 6. Defects
| Severity | Open | Closed |
|----------|------|--------|
| Critical / High / Medium / Low | 0 | 0 |
Details: `05-findings.md`.

## 7. Residual risks
- Free-plan rules are untested (no Free account; by design no extra accounts are created).
- Results depend on app versions that were not recorded for the first run.
- Pending: ____

## 8. Lessons learned
- Check preconditions (plan type) before executing: three cases had to be reclassified as Invalid.
- Pending: ____

## 9. Sign-off
Tester: Joshua Bankole | Date: ______
