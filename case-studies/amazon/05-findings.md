# Findings: Amazon (amazon.es)

Status: **Pending owner execution.** No test has been executed, so no findings exist. Do not add a finding without a reproduced result and evidence.

Rules
- Only real, reproduced findings go here, each with evidence in `evidence/`.
- Behaviour that follows the product's published rules is not a defect; put it under "Observations".
- Security issues are **not** tested or written up here. If you notice one in normal use, report it only through Amazon's official vulnerability reporting channel.
- Severity and priority: `docs/severity-priority.md` (repo-wide). Quick reference if that file is not available:

| Severity | Meaning |
|----------|---------|
| Critical | Core flow unusable, data loss, privacy or money exposure |
| High | Main feature broken, no reasonable workaround |
| Medium | Feature works partly or has a workaround |
| Low | Cosmetic, wording, minor layout |

## Defect log
| ID | Title | Severity | Priority | Test case | Status | Evidence |
|----|-------|----------|----------|-----------|--------|----------|
| — | Pending owner execution | | | | | |

## Defect template (copy for each finding)

### AMZ-BUG-###: <short title: what fails, where>
| Field | Value |
|-------|-------|
| Environment | Device, OS, app/browser version, account state, language, network |
| Test case | AMZ-TC-### or charter AMZ-EX# |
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

**Evidence** `evidence/AMZ-BUG-###_<yyyymmdd>_<desc>.png`

## How to capture evidence
| Platform | Screenshot | Screen recording |
|----------|------------|------------------|
| Android | Power + Volume down | Quick settings > Screen record |
| iOS | Side + Volume up | Control Centre > Screen Recording |
| Windows | Win + Shift + S | Win + Alt + R (Xbox Game Bar) |
| macOS | Cmd + Shift + 4 | Cmd + Shift + 5 |

Save to `case-studies/amazon/evidence/` using the naming in `04-execution-template.md`. Blur addresses, email, phone, card digits, order numbers and names of other people before committing.

## Observations (not defects)
- Pending owner execution.
