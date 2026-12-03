# Exploratory Charters: Spotify

Tester: Joshua Bankole (owner) | Account: own Premium account | Normal use only, no automation.
Replaces `docs/03-exploratory-notes.md` (blank template, moved here). The original "Free plan limits" session was replaced by charter 1 because the account is Premium.

How to run a charter: set a timer, stay on the mission, write notes as you go, screenshot anything odd into `evidence/` (`SP-EX<charter>-<nn>.png`), stop when the time box ends. Bugs go to `05-findings.md`; new test ideas go to `02-test-cases.md`.

## Charter SP-EX1: Premium offline on a commute
| Field | Content |
|-------|---------|
| Mission | Explore downloads and offline mode under real network changes to find content that fails to play or wrong offline states |
| Areas | Download/undownload, offline toggle, airplane mode, Wi-Fi/mobile switch, storage settings, podcasts episodes download |
| Time box | 45 min |
| Ideas | Download while switching network; lock screen during download; low storage; delete a song from a downloaded playlist; add a song to a downloaded playlist while offline |
| Notes | |
| Bugs | |
| Questions | |

## Charter SP-EX2: Spanish language and Madrid user
| Field | Content |
|-------|---------|
| Mission | Explore the app in Spanish to find untranslated text, truncation and search problems with Spanish input |
| Areas | All main screens, settings, error and empty states, search with ñ/á/ü, Spanish podcasts, dates and numbers |
| Time box | 30 min |
| Ideas | Switch language mid-session; long Spanish strings in buttons; search "pequeña", "corazón"; mix English and Spanish queries |
| Notes | |
| Bugs | |
| Questions | |

## Charter SP-EX3: Accessibility with a screen reader
| Field | Content |
|-------|---------|
| Mission | Use the app with TalkBack or VoiceOver only (screen curtain on if you can) to find unlabelled controls, focus traps and missing announcements |
| Areas | Home, Search, Library, Now Playing, playlist editing, settings, dialogs |
| Time box | 45 min |
| Ideas | Create a playlist without looking; reorder queue; dismiss a dialog; check largest font at the same time |
| Notes | |
| Bugs | |
| Questions | |

## Charter SP-EX4: Devices and sync (Spotify Connect)
| Field | Content |
|-------|---------|
| Mission | Explore playback transfer and library sync between the owner's phone and laptop to find lost position, wrong state or sync delays |
| Areas | Connect device picker, queue across devices, likes and playlist edits, volume control remote |
| Time box | 30 min |
| Ideas | Transfer during an ad-free track change; edit a playlist on both devices at once; lose network on one device while it is the active one; retest the SP-TC-009 lag on another machine |
| Notes | |
| Bugs | |
| Questions | |

## Charter SP-EX5: Developer dashboard and API behaviour
| Field | Content |
|-------|---------|
| Mission | Learn what the owner's developer app can do and which endpoints and limits apply, to keep the API inventory honest |
| Areas | Dashboard settings, app mode, quotas, API reference pages for the endpoints in `docs/05-api-test-notes.md` |
| Time box | 30 min |
| Ideas | Which endpoints return 403 for this app; what the token lifetime is; which headers come back on errors |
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
| Language / network | |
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

### New test ideas (to add to 02-test-cases.md)
- 

### Debrief (2-3 lines: what was covered, what was not, confidence)
- 
