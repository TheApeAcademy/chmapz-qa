# LEARN: Testing a product like Spotify (10 interview questions)

Answers are grounded in what this case study actually contains. Where a result is pending, the answer says so.

**1. How do you test a product you do not own and cannot automate?**
Normal use only, on my own account. I start from the business (market analysis), write requirements from observation, design manual cases with clear preconditions, and run time-boxed exploratory charters. Automation is limited to the official Web API with my own developer app. No scraping, no UI automation, no security testing.

**2. Three of your test cases were marked Invalid. Why not Pass?**
SP-TC-002, 006 and 007 test Free-plan limits, but the account is Premium. They were first recorded as Pass, which was wrong: the precondition was never met, so the result says nothing about Free-plan behaviour. Invalid makes that visible and keeps the pass rate honest. Lesson: check the precondition before you press play.

**3. Is a limit like "playlist name max 100 characters" a bug?**
No, it is a business rule. The test is whether the rule is enforced cleanly: 99 and 100 save in full, 101 is blocked or cut without an error screen, and what is saved equals what the field showed. That is boundary value analysis (SP-TC-032/033). The 100 and 300 limits were confirmed by the owner.

**4. How did you prioritise?**
From business risk. Spotify earns most of its revenue from Premium subscriptions, so playback, offline downloads and plan gates get P1/P2. Cosmetic and rarely used features get P3. The risk table in `00-market-analysis.md` maps each risk to test cases.

**5. How do you test the Web API without a user login?**
Client Credentials flow: the app gets a token with its client ID and secret and can read the public catalogue. The suite checks happy paths (search, track, album, artist, market, pagination) and negative paths (no token 401, bad ID 400, unknown ID 404, bad parameters 400, wrong secret `invalid_client`).

**6. How do you avoid hard-coded test data going stale in API tests?**
One public track ID is the anchor. Album and artist IDs are read from the track response and used in the next calls (chained requests). If the anchor ever disappears, one test fails with a clear 404 instead of many tests failing for unclear reasons.

**7. How do you handle rate limits without load testing?**
Requests are single and few. A helper reads `Retry-After` on a 429, waits (capped at 30 s) and retries once. That logic is tested offline with a stub, and I checked the tests catch a broken helper: changing it to retry twice made SP-API-021 and 022 fail.

**8. What does your suite do when credentials are missing?**
It skips the 18 live tests with the message "Not run: waiting for the owner's developer app credentials" and still runs the 4 offline tests. The run exits 0, so CI is not red for a missing secret, and the report says exactly why tests did not run. Evidence: `evidence/2026-12-03-api-run-no-credentials.json`.

**9. How would you test localisation for a Madrid user?**
Run the main screens in Spanish and look for untranslated strings, truncation and overlap; check search with accents ("Rosalía" vs "Rosalia"); check numbers and durations follow Spanish conventions. Cases SP-TC-022 to 024 and charter SP-EX2. Results pending owner execution.

**10. What accessibility checks fit manual testing of a mobile app?**
Screen reader pass (TalkBack/VoiceOver): every control has a meaningful name and state changes are announced. Largest system font: text scales and nothing important is cut off. Keyboard-only on desktop: visible focus, logical order, no traps. Cases SP-TC-025 to 028 and charter SP-EX3. Results pending owner execution.
