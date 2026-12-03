# Findings: Spotify

Status: **No defects recorded.** SP-TC-001 to 017 found none (owner, 2026-12-02). SP-TC-018 to 038 and the exploratory charters: pending owner execution. API suite: not run (credentials pending).

Rules
- Only real, reproduced findings go here. Each finding needs evidence in `evidence/`.
- Plan limits that work as described are business rules, not defects. Put them under "Observations".
- Security issues are **not** written up here. They go only through Spotify's official bug bounty program and its scope.
- Severity and priority: use `docs/severity-priority.md` (repo-wide). Quick reference if that file is not available:

| Severity | Meaning |
|----------|---------|
| Critical | Core flow unusable, data loss, privacy exposure |
| High | Main feature broken, no reasonable workaround |
| Medium | Feature works partly or has a workaround |
| Low | Cosmetic, wording, minor layout |

## Defect log
| ID | Title | Severity | Priority | Test case | Status | Evidence |
|----|-------|----------|----------|-----------|--------|----------|
| — | Pending owner execution | | | | | |

## Defect template (copy for each finding)

### SP-BUG-###: <short title: what fails, where>
| Field | Value |
|-------|-------|
| Environment | Device, OS version, app version, plan, language, network |
| Test case | SP-TC-### or exploratory charter SP-EX# |
| Date found | YYYY-MM-DD |
| Severity / Priority | |
| Reproducibility | e.g. 3/3 attempts |

**Steps to reproduce**
1. 
2. 

**Expected**

**Actual**

**Root cause (if known)**

**Impact** (who is affected and how)

**Suggested fix**

**Evidence** `evidence/SP-BUG-###_<yyyymmdd>_<desc>.png`

## How to capture evidence
| Platform | Screenshot | Screen recording |
|----------|------------|------------------|
| Android | Power + Volume down | Quick settings > Screen record |
| iOS | Side + Volume up | Control Centre > Screen Recording |
| Windows | Win + Shift + S | Win + Alt + R (Xbox Game Bar) |
| macOS | Cmd + Shift + 4 | Cmd + Shift + 5 |

Save to `case-studies/spotify/evidence/` with the naming in `04-execution-template.md`. Blur personal data (email, payment, other people's names) before committing.

## Observations (not defects)
See the observations list in `02-test-cases.md` (SP-TC-003, 004, 009, 012, 013/014, 016, 017).
