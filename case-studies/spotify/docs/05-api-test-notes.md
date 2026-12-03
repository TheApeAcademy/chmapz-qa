# API Test Notes: Spotify Web API (own developer app only)

Status: **Not run: waiting for the owner's developer app credentials.** The suite is written, typechecks, and skips cleanly without credentials (evidence below).

## 1. Scope and rules
- Official Web API only, called with the owner's own developer app.
- Client Credentials flow: app-level token, public catalogue only. No user data, no user login, no playback control.
- Single sequential-style requests. No load, no flooding, no attempts to bypass limits. A 429 is handled by waiting for `Retry-After` and retrying once.
- Security issues are not tested here. They go through Spotify's official bug bounty program and its scope.

## 2. How the owner adds credentials
1. Go to developer.spotify.com, log in with your own Spotify account, open the **Dashboard**.
2. Click **Create app**. Name: `qa-portfolio-api-tests`. Description: "Portfolio API tests (catalogue only)". Redirect URI: `http://127.0.0.1:8888/callback` (required by the form; not used by this flow). Tick **Web API**. Accept the terms. Save.
3. Open the app > **Settings**. Copy the **Client ID**. Click **View client secret** and copy it.
4. In the repo root, copy the example file and fill it in:
   ```powershell
   Copy-Item case-studies\spotify\.env.example case-studies\spotify\.env
   notepad case-studies\spotify\.env
   ```
   ```
   SPOTIFY_CLIENT_ID=<paste client id>
   SPOTIFY_CLIENT_SECRET=<paste client secret>
   ```
5. Check it is ignored before any commit: `git check-ignore case-studies/spotify/.env` must print the path. Never paste the values in chat, issues or commits.
6. Run: `npx playwright test --project=spotify-api --reporter=list`
7. If the secret leaks, rotate it in the dashboard (Settings > Rotate client secret).

The suite reads `case-studies/spotify/.env` first; values already set in the shell environment take priority.

## 3. Files
| File | Purpose |
|------|---------|
| `automation/playwright/tests/api/spotify/spotify-client.ts` | Token (Client Credentials), credential check, skip message, `Retry-After` parsing, 429 retry helper, response-time annotations |
| `automation/playwright/tests/api/spotify/catalogue.spec.ts` | Happy paths: token, search, track, album, artist, market, pagination |
| `automation/playwright/tests/api/spotify/errors.spec.ts` | Negative cases: 401, 400, 404, bad parameters, wrong secret |
| `automation/playwright/tests/api/spotify/rate-limit.spec.ts` | Offline unit tests of the 429 handling (stubbed, no network) |
| `playwright.config.ts` | One added project: `spotify-api` (own `testDir`, no browser, no dependency on the Champzz setup project) |
| `automation/playwright/tsconfig.json` | Strict typecheck: `npx tsc -p automation/playwright/tsconfig.json` |

## 4. Test inventory
| ID | Endpoint | Check | Req | Result |
|----|----------|-------|-----|--------|
| SP-API-001 | POST accounts token + GET /tracks/{id} | Client Credentials token is accepted by the API | SP-REQ-020 | Not run |
| SP-API-002 | GET /search type=artist | 200, JSON, `limit` echoed, ≤ 5 items, all `type=artist`, top hit relevant | SP-REQ-022 | Not run |
| SP-API-003 | GET /search type=track,album (accented query) | Both groups present, no unrequested group | SP-REQ-022 | Not run |
| SP-API-004 | GET /tracks/{id} | id, type, name, duration, artists, album present | SP-REQ-023 | Not run |
| SP-API-005 | GET /albums/{id} (id read from the track) | Album lists the track (chained call) | SP-REQ-023 | Not run |
| SP-API-006 | GET /artists/{id} (id read from the track) | Artist resolves with right name (chained call) | SP-REQ-023 | Not run |
| SP-API-007 | GET /tracks/{id}?market=ES | `is_playable` is a boolean | SP-REQ-026 | Not run |
| SP-API-008 | GET /search limit=2 offset=0 / 2 | Offsets echoed, 2 items each, no overlap, next/previous links | SP-REQ-027 | Not run |
| SP-API-010 | GET /tracks/{id} without token | 401 + error body | SP-REQ-021 | Not run |
| SP-API-011 | GET /tracks/{id} with bad token | 401 + error body | SP-REQ-021 | Not run |
| SP-API-012 | GET /tracks/not-a-valid-id! | 400 + error body | SP-REQ-024 | Not run |
| SP-API-013 | GET /tracks/0000000000000000000000 | 404 + error body (confirm on first run) | SP-REQ-024 | Not run |
| SP-API-014 | GET /search without q | 400 | SP-REQ-024 | Not run |
| SP-API-015 | GET /search type=spaceship | 400 | SP-REQ-024 | Not run |
| SP-API-016 | GET /search limit=1000 | 400 | SP-REQ-027 | Not run |
| SP-API-017 | GET /search offset=-1 | 400 | SP-REQ-027 | Not run |
| SP-API-018 | GET /tracks/{id}?market=ZZ | 400 (confirm on first run) | SP-REQ-026 | Not run |
| SP-API-019 | POST accounts token with wrong secret | 400 or 401, `error=invalid_client` (one request) | SP-REQ-021 | Not run |
| SP-API-020 | (offline) `parseRetryAfter` | Seconds parsed, junk rejected, wait capped at 30 s | SP-REQ-025 | Pass |
| SP-API-021 | (offline) 429 then 200 | One retry after Retry-After | SP-REQ-025 | Pass |
| SP-API-022 | (offline) 429 twice | Only one retry, no retry storm | SP-REQ-025 | Pass |
| SP-API-023 | (offline) 404 | No retry, no wait | SP-REQ-025 | Pass |

Expected codes come from the public Web API reference. SP-API-013 and SP-API-018 are the least certain: if the first real run shows a different documented code, update the assertion and record the change here with the date.
Endpoint availability for new developer apps has changed over time (some endpoints were restricted for new apps). If a call returns 403, record it as "Blocked: endpoint not available to this app", not as a defect.

## 5. Runs
| Date (UTC) | Command | Credentials | Result | Evidence |
|------------|---------|-------------|--------|----------|
| 2026-12-03 | `npx tsc -p automation/playwright/tsconfig.json` | n/a | Exit 0, no type errors | Run output in commit notes |
| 2026-12-03 | `npx playwright test --project=spotify-api` | Absent | 4 passed (offline helper tests), 18 skipped with the "Not run: waiting for the owner's developer app credentials" message, 0 failed | `case-studies/spotify/evidence/2026-12-03-api-run-no-credentials.json`, `.txt` |
| 2026-12-03 | Mutation check: helper changed to retry twice | Absent | SP-API-021 and SP-API-022 failed as they should; helper restored | Not saved (manual check) |

## 6. Limits and behaviour observed
- Pending first real run (response times are recorded per request as `response-time-ms` annotations in the report).

## 7. Decisions
- Playwright only; no Postman collection for now. One tool keeps the run to a single command. A Postman collection can be exported later from the same inventory.
- Anchor data is one public track ID; album and artist IDs are read from it at run time, so the suite does not depend on many hard-coded IDs.
- Credentials stay in `case-studies/spotify/.env` (already git-ignored) so the case study keeps its own config.
