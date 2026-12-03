# Champzz: API testing

Champzz has no public REST API of its own. Its API surface is:

1. **Next.js route handlers** (7) and **server actions** (form posts from the app's pages).
2. **The Supabase API** of the `champzz` project: the REST interface over 68 tables, 75 database functions (`/rest/v1/rpc/...`) and Auth. The browser never calls it directly, but it is reachable by anyone holding the publishable key, which is public by design, plus a user's token. So it was tested as an attacker would use it.

## 1. Route handlers

| Route | Who may call it | Guard (code) | Tests | Result |
|---|---|---|---|---|
| `GET /auth/callback` | Anyone with an email link | Verifies `token_hash` or `code` with Supabase; `next` must be a same-site path and is appended to the app's own base URL, so it cannot leave the site | Code review; E2E `12-password-reset.spec.ts` | Pass |
| `POST /api/test/lifecycle` | Test runs only | Enabled only with `ENABLE_TEST_HOOKS=1` | Production probe: 404 (Run 007) | Pass |
| `POST /api/webhooks/flutterwave` | Flutterwave | `verif-hash` header must match the secret; transaction re-verified with Flutterwave; amount checked against the stored checkout; idempotent | Production: forged hash 401, missing hash 401 (Run 007); staging E2E: verified, repeated, mismatched amount (Run 006) | Pass |
| `GET /media/[id]` | Members who can see the item | UUID check; row read with the caller's own database session, so RLS decides; 404 otherwise | Code review; E2E `11-parity.spec.ts` (Digital Bank) | Pass |
| `GET /o/[org]/export/[kind]` | Org Admin of that club | Membership with role `org_admin` for the slug, else 404; formula cells neutralised | Production: admin 200 CSV, teacher 404, other club's admin 404, anonymous 404 (Run 012) | Pass |
| `GET /o/[org]/billing/return` | Flutterwave redirect | No sign-in needed by design; query string never trusted, `settleTransaction` re-verifies with Flutterwave | Code review; staging E2E hosted-checkout flow (Run 006) | Pass |
| `GET /p/calendar` | Signed-in adult | 401 without a session | Code review | Pass |

## 2. Supabase API (production, QA accounts)

Tool: Node 22 `fetch` scripts in [`automation/probes/`](../../automation/probes/), each writing a JSON evidence file. Authentication: `POST /auth/v1/token?grant_type=password` with the QA account, then `Authorization: Bearer <access token>` plus the `apikey` header.

| Probe | Requests | What it proves | Result | Run |
|---|---|---|---|---|
| `tenant-isolation-reads.cjs` | 204 (68 tables × 3 callers) | No member can read another club's rows; anonymous reads only pricing | 0 cross-club rows | 010 |
| `tenant-isolation-writes.cjs` | 18 | Cross-club insert, update, delete refused | All refused (401/403 or 0 rows) | 010 |
| `privilege-escalation.cjs` | 7 | Billing state cannot be changed by an Org Admin | 6 refused, 1 allowed by design (`ai_enabled`) | 010 |
| `rpc-cross-club.cjs` | 27 | Security-definer functions check the caller's club | 26 `not_allowed`, 1 information leak (CHZ-SEC-004), 0 changes | 011 |
| `tenant-isolation-reads-kid-parent.cjs` | 136 (68 tables × 2 callers) | Parent and Kid see only their own child; no other club | 0 cross-club rows | 013 |
| `kid-self-reward.cjs` + rerun | 27 | Kid and Parent cannot award unearned rewards | All refused; Arena score clamped | 013 |

### Status codes observed and what they mean

| Code | Meaning in Supabase | Seen when |
|---|---|---|
| 200 with `[]` / 0 rows | RLS filtered the target out; nothing visible or changed | Update of another club's row |
| 400 `PGRST204` | Column not found in schema cache | Wrong column name in a probe (2 cases discarded and rerun) |
| 400 with a function exception | Function raised, e.g. `not_allowed` | Cross-club RPC calls |
| 401 `42501` | Anonymous role lacks the privilege | All anonymous writes |
| 403 `42501` | Signed-in role lacks the privilege, or RLS `with check` failed | Cross-club inserts, billing columns |

A 200 is therefore not a failure by itself: the probes count returned rows and compare checksums, not only status codes.

## 3. API test design

- **Positive control first.** Each probe also shows the caller can reach its own data (admin sees its own club, 1 row in `organizations`; admin export returns CSV), so a "0 rows" result cannot come from a broken login.
- **Real tokens, real roles.** Accounts are created through the product's UI, so the tokens are exactly what real users get.
- **No destructive call against other people's data.** Destructive functions are pointed at QA club B only; read-type and refused-by-design calls use the demo club.
- **Before/after checksums** (md5 of each target row) on every write-type test.

## 4. Not covered yet

| Item | Reason |
|---|---|
| Storage bucket access by URL (`kid-uploads`, `club-media`, `verse-recordings`) | No objects on production; run on staging |
| Postman collection for Champzz | The probes cover the same requests with stronger assertions (row counts, checksums); Postman/Newman is used for DOBERMAN and Restful-Booker (`automation/postman/`) |
