# Champzz: Security assessment

Date: 2026-12-03. Target: https://champzz.vercel.app and its Supabase project, with the owner's approval for QA accounts, an account-creation burst and cleanup. Method: OWASP ASVS 4.0.3 (authentication, session, access control, configuration) and the OWASP API Security Top 10 (2023), applied through code review, the product's own security tests, and probes against production.

## 1. Summary

| Result | Count |
|---|---|
| Critical / High findings | **0** |
| Medium | 3 (CHZ-SEC-001, 002, 003) |
| Low | 1 (CHZ-SEC-004) |
| Controls checked | 32 (section 3): 29 working, 3 failing (the Medium findings) |

The core risk, one club seeing another club's children, was tested at all three enforcement layers on production and **no leak was found**. The open findings are about account enumeration, missing browser hardening and abuse of sign-up.

## 2. Findings

Full write-ups with steps, root cause and evidence: [`05-defects.md`](05-defects.md).

| ID | Finding | Severity | OWASP | Status |
|---|---|---|---|---|
| CHZ-SEC-001 | Sign-up reveals whether an email is registered | Medium | ASVS V2.2 / API2 | Open, confirmed on production |
| CHZ-SEC-002 | No Content-Security-Policy header | Medium | ASVS V14.4.3 / API8 | Open, confirmed on production |
| CHZ-SEC-003 | No sign-up throttle; username path bypasses Supabase limits (35 accounts in 260 s) | Medium | ASVS V2.2.1 / API4, API6 | Open, confirmed on production |
| CHZ-SEC-004 | `approve_kid` reveals another club's kid state before checking the caller | Low | API1 (information) | Open, confirmed on production |

## 3. Controls verified

### Access control (API1 BOLA, API5 function-level authorisation)

| Control | Evidence | Result |
|---|---|---|
| RLS on all 68 tables: no cross-club rows for signed-in members | Run 010 | Pass |
| Anonymous: no data except pricing | Run 010 | Pass |
| Cross-club insert, update, delete refused | Run 010 | Pass |
| 26 of 27 security-definer functions refuse other clubs' IDs; no data changed | Run 011 | Pass (1 Low) |
| Page guards: 108 role × page cells match the code's rules | Run 012 | Pass |
| Exports for Org Admin only | Run 012 | Pass |
| Invite links single-use | Run 012 | Pass |
| Kids cannot open staff pages; parents see only their children | E2E, Run 006 | Pass |
| Parent and Kid tokens: 0 cross-club rows in 68 tables; quiz answers and PIN data hidden | Run 013 | Pass |
| Kid and Parent cannot award themselves stars, points, badges, certificates, check-ins or confirmation; Arena score clamped | Run 013 | Pass |

### Authentication and session (API2)

| Control | Evidence | Result |
|---|---|---|
| Login error does not reveal whether the account exists | E2E Run 006; production Run 007 | Pass |
| Password reset does not reveal whether the account exists | E2E Run 006 | Pass |
| Reset link single-use; old password stops working | E2E Run 006 | Pass |
| Kid PIN: 5 wrong attempts lock the account; per-device throttle in the database (`rate_limited`) | E2E Run 006; foundation migration | Pass |
| Redirect after sign-in / email link stays on the site (`safeNext`, base URL prefix) | Code review | Pass |
| Sign-up does not reveal registered emails | Run 007 | **Fail, CHZ-SEC-001** |
| Sign-up rate-limited | Runs 008, 009 | **Fail, CHZ-SEC-003** |

### Business logic and payments (API6 sensitive business flows)

| Control | Evidence | Result |
|---|---|---|
| Webhook: forged and missing signatures refused on production | Run 007 | Pass |
| Webhook: re-verification, idempotency, amount check | E2E Run 006 | Pass |
| Org Admin cannot change billing period, payments, status or demo flag | Run 010 | Pass |
| Pro-only AI stays locked without the plan even if the club switch is on | Run 010 + `ai_status()` | Pass |
| Kid limit holds under simultaneous registrations | E2E Run 006 | Pass |
| Daily point caps enforced by the server | E2E Run 006 | Pass |

### Child-safety data handling

| Control | Evidence | Result |
|---|---|---|
| Concerns visible only to their handlers; anonymous concerns stay anonymous | E2E Run 006; `staff_concerns` source | Pass |
| Uploads checked by a grown-up before parents see them | E2E Run 006 | Pass |
| Champ Buddy: names stripped before the AI, distress diverted to staff | E2E Run 006 (AI stand-in) | Pass |
| CSV exports neutralise formula injection | Code review | Pass |

### Configuration (API8)

| Control | Evidence | Result |
|---|---|---|
| HSTS with preload, nosniff, `X-Frame-Options: DENY`, Referrer-Policy, tight Permissions-Policy | Run 007 | Pass |
| Content-Security-Policy | Run 007 | **Fail, CHZ-SEC-002** |
| Test hooks disabled in production | Run 007 | Pass |
| No database key or URL shipped to the browser | Run 010 (611 KB of `/login` JavaScript searched) | Pass |
| Secrets not in the repository | Secret grep before every push | Pass |

## 4. Not covered

| Item | Reason | Plan |
|---|---|---|
| Storage buckets by direct URL | No objects on production | Staging test with uploads |
| ZAP baseline scan | CI workflow being added (`.github/workflows/`); not run yet | First CI run |
| Dependency audit of the CHAMPZZ repo | `npm audit` in CI | First CI run |

## 5. Recommendations, in order

1. **CHZ-SEC-003:** add a database-backed throttle to sign-up (reuse the kid PIN `rate_limited` pattern) and a bot challenge. Biggest abuse surface.
2. **CHZ-SEC-001:** neutral sign-up response for existing emails, plus a "someone tried to sign up with your email" notice.
3. **CHZ-SEC-002:** ship a CSP in report-only mode with Next.js nonces, then enforce.
4. **CHZ-SEC-004:** swap the order of the state and role checks in `approve_kid`; review other functions for the same pattern.
