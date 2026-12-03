# DOBERMAN: Code review of deployed edge functions

Date: 2026-12-03. Source read from the **deployed** functions on Supabase project `DOBERMAN` (the repo holds only 4 of the 18 functions, see `docs/phase-0-inventory.md` observation 1). Each finding names the function version and its deployed bundle hash so it can be re-checked.

Status of each finding: **Code** = seen in the deployed source, not yet reproduced live. **Confirmed** = reproduced against production with QA accounts (see `04-execution-log.md`).

## Endpoint inventory

| Function | Version | Gateway JWT check | Auth in code | Paid upstream |
|---|---|---|---|---|
| eyes-analyze | 22 | Off | None | Hive, Hugging Face, Anthropic/Gemini |
| nose-analyze | 9 | Off | None (body `user_id`, limit 3/day keyed on it) | Anthropic/Gemini |
| brain-chat | 10 | Off | None | Anthropic/Gemini |
| news-verify | 10 | Off | To review | Anthropic/Gemini |
| text-analyze | 2 | Off | None (body `user_id`, limit 5/day keyed on it) | Anthropic/Gemini |
| voice-analyze | 4 | Off | To review | Hive |
| scam-link-analyze | 3 | Off | To review | Anthropic/Gemini |
| globe-country-brief | 3 | Off | To review | Anthropic/Gemini |
| news-feed | 8 | Off | To review | News source |
| ingest-threat-feed | 6 | Off | To review | none known |
| diag-eyes-keys | 10 | Off | None | Hive |
| diag-hive-key | 8 | Off | None | Hugging Face |
| voice-analyser | 3 | On | | |
| process-scan | 6 | On | | |
| breach-check | 8 | On | | |
| news-intelligence | 10 | On | | |
| scam-link-analyser | 5 | On | | |
| daye-assistant | 6 | On | | |

Note the duplicate pairs (`voice-analyser` / `voice-analyze`, `scam-link-analyser` / `scam-link-analyze`): the newer `-analyze` versions have the JWT check switched off. Which one the app calls is checked in the client bundle during live testing.

## Findings

### DOB-SEC-001: eyes-analyze has no authentication and trusts `user_id` from the request body (Critical, Code)

- **Where:** `eyes-analyze` v22, bundle `89d7ff85…a78ab`. `const { file_url, file_type, file_name, user_id } = await req.json()`, then inserts into `eyes_scans` and `usage_logs` with the service role key.
- **Impact:** OWASP API1 (BOLA) and API2 (broken authentication). Anyone can create scan records in any user's history. No daily limit check exists in the function, so the "3 EYES a day" free-tier limit is enforced only in the browser (OWASP API4, unrestricted resource consumption): each call spends Hive credit and an Anthropic or Gemini request.
- **Also:** errors return the raw database message to the caller (`error.message`), which leaks table and constraint names (API8).

### DOB-SEC-002: eyes-analyze fetches any URL from the server (High, Code)

- **Where:** Hugging Face fallback: `await fetch(file_url)` with no scheme, host or size check.
- **Impact:** OWASP API7 (SSRF). The function will fetch any URL the caller gives and forward the bytes to Hugging Face. It also lets a caller make the function download very large files (cost and timeout). Only reachable when the Hive call fails or no Hive key is set.

### DOB-SEC-003: brain-chat daily limit bypassed by changing `user_id` (High, Code)

- **Where:** `brain-chat` v10, bundle `d8e6f4bf…46f4af`. The limit counts `usage_logs` rows for the `user_id` sent in the body. No authentication.
- **Impact:** Anyone can send unlimited messages by sending a new `user_id` each time; the reply is generated before any database write, so a non-existent user still gets an answer. Each message is a paid model call with up to 1,000 output tokens and an unbounded `messages` history (OWASP API4).

### DOB-SEC-004: brain-chat overwrites a conversation by ID without checking its owner (High, Code)

- **Where:** `update brain_conversations set messages = … where id = conversation_id` with the service role key, no `user_id` filter.
- **Impact:** OWASP API1 (BOLA). Anyone holding a conversation ID can replace another user's chat history. IDs are UUIDs, so the attacker needs one first (for example from a shared screenshot, logs or another leak); severity is High rather than Critical for that reason.
- **Also:** client messages with role `system` are appended to the system prompt by design, which lets any caller rewrite the assistant's instructions (prompt injection by design; scope rules in the prompt can be removed).

### DOB-SEC-005: Diagnostic functions spend paid credit for anonymous callers (Medium, Code)

- **Where:** `diag-eyes-keys` v10 (calls Hive v3 with a fixed audio file and returns the first 2,500 characters of Hive's raw response) and `diag-hive-key` v8 (calls Hugging Face inference). No authentication, no limit.
- **Impact:** OWASP API8 (security misconfiguration) and API4. Leftover debug endpoints in production; each anonymous request costs credit. The response also reveals which provider keys are configured.
- **Suggested fix:** delete both functions.

### DOB-SEC-006: nose-analyze and text-analyze repeat the same pattern (High, Code)

- **Where:** `nose-analyze` v9 (bundle `be0c8932…be91`) and `text-analyze` v2 (bundle `ad973c76…6761`). Both take `user_id` from the body, check the daily limit against it, call the paid model, then write with the service role key.
- **Database detail (read-only SQL, 2026-12-03):** `usage_logs.user_id`, `eyes_scans.user_id`, `nose_scans.user_id` and `brain_conversations.user_id` reference `profiles`; `text_scans` has no foreign key. So with a random `user_id`: the paid model call always runs first; `usage_logs` inserts fail silently (errors not checked), so the counter never increases; `text-analyze` stores the scan anyway under a user that does not exist. With another real user's ID, every write succeeds in that user's name.
- **Impact:** OWASP API1, API2, API4, same as DOB-SEC-001 and DOB-SEC-003.
- **Also (nose-analyze):** the user's text is placed inside the prompt without separation, so the stored "risk report" can be steered by the input (prompt injection). Low on its own; matters if reports are ever shared.

## Suggested fix pattern (all findings above)

1. Turn the gateway JWT check back on (`verify_jwt = true`) for every function the app calls with a signed-in user.
2. In each function, get the user from the token (`supabase.auth.getUser(token)`) and ignore any `user_id` in the body.
3. Enforce daily limits on the server, keyed on that verified user, before any paid call.
4. For `brain_conversations` updates, filter on both `id` and the verified `user_id`.
5. Allow-list `file_url` to the app's own storage bucket.
