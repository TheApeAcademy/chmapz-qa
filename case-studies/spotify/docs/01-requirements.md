# Requirements: Spotify (case study)

Status: DRAFT, derived from normal-user observation of the product. SP-REQ-012 to 019 added 2026-12-03 (Premium plan confirmed by owner). Validate against exploratory notes and the developer dashboard.
Scope: what a normal user sees (manual) and what the official Web API exposes to my own developer app.
ID format: SP-REQ-###

## Functional: user-facing
| ID | Area | Requirement | Priority |
|----|------|-------------|----------|
| SP-REQ-001 | Search | User can search artists, tracks, albums, playlists and get relevant results | P1 |
| SP-REQ-002 | Search | Search handles empty, 1-character, very long and special-character input without errors | P2 |
| SP-REQ-003 | Playback | User can play, pause, seek and skip a track | P1 |
| SP-REQ-004 | Playback | Playback state stays consistent under rapid play/pause/skip | P2 |
| SP-REQ-005 | Free plan | Free plan restrictions (skips, track selection, quality, offline) are enforced consistently | P1 |
| SP-REQ-006 | Ads | Ads play on Free plan without breaking player controls | P2 |
| SP-REQ-007 | Playlists | User can create, rename, edit and delete a playlist | P1 |
| SP-REQ-008 | Playlists | Playlist names accept long text, emojis and special characters and display correctly | P2 |
| SP-REQ-009 | Queue | User can add to and reorder the queue (where the plan allows) | P2 |
| SP-REQ-010 | Devices | Playback can move between devices without losing position | P2 |
| SP-REQ-011 | Network | App handles network loss and recovery gracefully | P2 |
| SP-REQ-012 | Offline (Premium) | Premium user can download content, play it offline, and remove downloads | P1 |
| SP-REQ-013 | Settings (Premium) | Audio quality options are selectable on Premium and persist after restart | P2 |
| SP-REQ-014 | Localisation | Spanish UI is complete and readable; search handles accents; formats follow Spanish conventions | P2 |
| SP-REQ-015 | Accessibility | Core screens work with TalkBack/VoiceOver, large system fonts and keyboard-only use | P2 |
| SP-REQ-016 | Privacy | Private session and social/privacy settings hide listening activity as described and persist | P2 |
| SP-REQ-017 | Sharing | Shared links to own playlists open correctly for a logged-out viewer | P3 |
| SP-REQ-018 | Sync | Library changes (likes, playlists) sync between the user's devices | P2 |
| SP-REQ-019 | Session | Log out / log in keeps the user's library intact | P3 |

## Functional: Web API (own developer app only)
| ID | Area | Requirement | Priority |
|----|------|-------------|----------|
| SP-REQ-020 | Auth | App obtains a valid access token using the official auth flow | P1 |
| SP-REQ-021 | Auth | Requests without or with an invalid token are rejected with the documented status code | P1 |
| SP-REQ-022 | Search API | Search endpoint returns results in the documented structure | P1 |
| SP-REQ-023 | Catalog API | Track/album/artist lookup by ID returns correct, well-formed data | P1 |
| SP-REQ-024 | Errors | Invalid IDs and bad parameters return documented 4xx errors | P2 |
| SP-REQ-025 | Limits | Rate limiting responses (429) are handled per docs; no deliberate flooding | P3 |
| SP-REQ-026 | Market | The market parameter changes availability fields (is_playable) as documented | P3 |
| SP-REQ-027 | Pagination | limit/offset paging returns the requested window with next/previous links | P2 |

Web API requirements are covered by the Playwright suite (SP-API-### in `docs/05-api-test-notes.md`).

## Non-functional
| ID | Area | Requirement | Priority |
|----|------|-------------|----------|
| SP-NFR-001 | Performance | API responses return in a reasonable time for single requests (measure, no load testing) | P3 |
| SP-NFR-002 | Usability | Core flows are completable on the tested platform without confusion | P3 |

## Out of scope
Attack-style testing, brute force, load testing, UI automation of web player or login, other users' accounts. Security issues go through the official bug bounty program only.
