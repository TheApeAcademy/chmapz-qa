# Test Cases: Spotify (case study)

Scope: manual tests as a normal user on my own account. API cases get added after the developer dashboard session.
ID format: SP-TC-### | Req ID links to 01-requirements.md | Status: Not run / Pass / Fail / Blocked
Rule: Free plan limits are business rules. A limit being enforced is a Pass, not a bug.

| ID | Title | Req ID | Type | Priority | Steps | Expected result | Status |
|----|-------|--------|------|----------|-------|-----------------|--------|
| SP-TC-001 | Search artist, open page, play track | SP-REQ-001 | Manual | P1 | Search a known artist, open the artist page, play a track | Artist found, page loads, track plays | Not run |
| SP-TC-002 | Play album and playlist on Free | SP-REQ-005 | Manual | P1 | Play an album, then a playlist, try picking a specific song | Behavior matches what the UI states for Free | Not run |
| SP-TC-003 | Repeated skipping | SP-REQ-005 | Manual | P1 | Skip forward repeatedly until blocked or 15 times | Limit, if any, is enforced consistently with a clear message | Not run |
| SP-TC-004 | Previous track and seek bar | SP-REQ-003 | Manual | P1 | Go to previous track, drag the progress bar | Works, or is blocked with a clear message | Not run |
| SP-TC-005 | Ads do not break controls | SP-REQ-006 | Manual | P2 | Let an ad play, try volume and controls | Ad plays, controls behave as the UI states, playback resumes after | Not run |
| SP-TC-006 | Audio quality options on Free | SP-REQ-005 | Manual | P2 | Open settings, check quality options and locked ones | Locked options are clearly marked and cannot be selected | Not run |
| SP-TC-007 | Offline download on Free | SP-REQ-005 | Manual | P2 | Look for download or offline mode | Unavailable or gated with a clear upgrade message, no crash | Not run |
| SP-TC-008 | Queue add and reorder | SP-REQ-009 | Manual | P2 | Add a song to queue, try reordering | Works, or is restricted consistently with the UI | Not run |
| SP-TC-009 | Switch device mid-song | SP-REQ-010 | Manual | P2 | Play on phone, switch to desktop | Playback moves, position kept or behavior documented | Not run |
| SP-TC-010 | Playlist create, rename, delete | SP-REQ-007 | Manual | P1 | Create a playlist, add songs, rename, delete | Each step succeeds and the playlist is gone after delete | Not run |
| SP-TC-011 | Search edge inputs | SP-REQ-002 | Manual | P2 | Search empty, 1 letter, emojis, 200 characters | No crash or error screen, sensible empty or results state | Not run |
| SP-TC-012 | Playlist name long and special characters | SP-REQ-008 | Manual | P2 | Name a playlist with a very long name, symbols like <>&"', and emojis | Saved and displayed correctly on every screen | Not run |
| SP-TC-013 | Airplane mode mid-song | SP-REQ-011 | Manual | P2 | Enable airplane mode while playing, then restore | App handles the drop without crash and recovers | Not run |
| SP-TC-014 | Wi-Fi to mobile data switch | SP-REQ-011 | Manual | P2 | Switch network while playing | Playback continues or recovers cleanly | Not run |
| SP-TC-015 | Rapid play, pause, skip x10 | SP-REQ-004 | Manual | P2 | Tap play, pause and skip rapidly 10 times | Player state stays consistent with what is audible | Not run |
| SP-TC-016 | Add same song to playlist twice | SP-REQ-007 | Manual | P3 | Add one song to a playlist twice | Duplicate warning or documented behavior | Not run |
| SP-TC-017 | Same account on two devices | SP-REQ-010 | Manual | P3 | Play on two devices at once | Documented behavior, no corrupted state | Not run |
