# Exploratory Charters: Tinder

Tester: Joshua Bankole (owner) | Account: own account, own phone | Normal use only, no automation. Status: **pending owner execution**.
Same hard rules as `02-test-cases.md`: no test messages to real people, no non-genuine reports or blocks, no purchases, restore the profile afterwards.

How to run: set a timer, follow the mission, take notes as you go, screenshot only your own screens into `evidence/` (`TIN-EX<charter>-<nn>.png`; no other people's profiles), stop at the time box. Bugs go to `05-findings.md`.

## Charter TIN-EX1: Profile editor robustness
| Field | Content |
|-------|---------|
| Mission | Explore the profile editor with unusual but valid input to find save failures, display errors and limit inconsistencies |
| Areas | Bio, job, school, interests, photos, prompts (if present), Preview |
| Time box | 30 min |
| Ideas | Paste from other apps (rich text); RTL text; line breaks; many emoji; edit while switching network; edit then background the app |
| Notes | |
| Bugs | |
| Questions | |

## Charter TIN-EX2: Safety and reporting UX (no submissions)
| Field | Content |
|-------|---------|
| Mission | Walk through every safety entry point to find dead ends, untranslated text or flows that cannot be cancelled, without submitting anything |
| Areas | Safety Centre, report entry points (profile, chat), block contacts, verification info |
| Time box | 30 min |
| Ideas | Back button at each step; rotate screen; Spanish UI; screen reader on the report flow |
| Notes | |
| Bugs | |
| Questions | |

## Charter TIN-EX3: Privacy, permissions and settings persistence
| Field | Content |
|-------|---------|
| Mission | Change permissions and privacy settings in different orders to find settings that do not persist or states the app does not explain |
| Areas | Location, notifications, contacts permissions; privacy preferences; discovery visibility |
| Time box | 30 min |
| Ideas | Deny then allow; "only while using"; precise vs approximate location; restart between changes |
| Notes | |
| Bugs | |
| Questions | |

## Charter TIN-EX4: Spanish UI and accessibility together
| Field | Content |
|-------|---------|
| Mission | Use the app in Spanish with the largest font and a screen reader to find truncation, missing labels and mixed languages |
| Areas | Settings, profile editor, paywall screens (close, do not buy), Safety Centre |
| Time box | 30 min |
| Ideas | Longest Spanish strings on buttons; announcements in Spanish; formats (km, €, dates) |
| Notes | |
| Bugs | |
| Questions | |

---

## Blank session sheet (copy per session)

| Field | Value |
|-------|-------|
| Charter ID | |
| Tester | |
| Date / start time | |
| Duration (planned / actual) | |
| Device, OS, app version | |
| Language / network / tier | |
| Time split (% setup / test / bug investigation) | |

### Notes (timestamped)
| Time | What I did | What I saw | Follow-up |
|------|------------|------------|-----------|
| | | | |

### Bugs found
| Finding ID | Title | Severity | Evidence |
|------------|-------|----------|----------|
| | | | |

### Questions / issues blocking testing
- 

### New test ideas
- 

### Safety check at the end
- [ ] No message, report, block or unmatch sent to a real person for testing
- [ ] No purchase made
- [ ] Profile restored

### Debrief (2-3 lines)
- 
