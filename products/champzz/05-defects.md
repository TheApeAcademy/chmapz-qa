# Champzz: Defects

Severity and priority definitions: [docs/severity-priority.md](../../docs/severity-priority.md). Product defects are mirrored as GitHub Issues; test defects are tracked here only.

## Test defects

All found in Run 001 (pgTAP, local staging, 2026-12-03). Evidence: [evidence/2026-12-03-pgtap-local.log](evidence/2026-12-03-pgtap-local.log).

| ID | Title | Test | Root cause | Severity | Priority | Status |
|---|---|---|---|---|---|---|
| TD-001 | Lifecycle test expects new clubs to start `pending` | 03_lifecycle #1 | 14-day trial (`simple_doors`) makes new clubs `active` | Low | P2 | Open |
| TD-002 | Lifecycle test expects no join code for a new club | 03_lifecycle #3 | Same as TD-001 | Low | P2 | Open |
| TD-003 | Lifecycle test for "pending club cannot make a join code" can no longer reach its precondition | 03_lifecycle #5 | Same as TD-001. The rule itself is now untested: the test must create a pending club directly | Medium | P2 | Open |
| TD-004 | Games test hard-codes 2 default packs | 08_games #5 | `cct_content` added packs | Low | P3 | Open |
| TD-005 | Games test hard-codes 60 default questions | 08_games #7 | Same as TD-004 | Low | P3 | Open |
| TD-006 | Faith Quest test hard-codes 4 default quests | 09_delight #1 | `cct_content` added Genesis lessons as quests | Low | P3 | Open |
| TD-007 | Clubhouse test never makes the club public | 10_parity #3 | `simple_doors` made clubs private by default and hid posts of unlisted clubs | Medium | P2 | Open |

| TD-008 | E2E logo test expects "CHAMPZZ" | 00-public-site | Wordmark changed 2026-11-27 | Low | P3 | Open |
| TD-009 | Sign-up locator `getByLabel('Email')` is ambiguous | 01-org-lifecycle (4 tests) | Second, optional email field added | **High** | P1 | Open |
| TD-010 | Kid sign-out expected to return to the club page | 03-auth, 04-isolation | Single sign-in page | **High** | P1 | Open |
| TD-011 | Wrong-password message wording | 03-auth | Username sign-in added | Low | P2 | Open |
| TD-012 | Little Champs attribute read from `main` | 05-kids-core | Attribute moved to wrapper | Low | P3 | Open |
| TD-013 | Sign-out helper assumes a button on every page | 07-team-tools | Invite page has no sign-out | Medium | P2 | Open |
| TD-014 | Motto locator not exact | 07-team-tools | Motto shown twice | Low | P3 | Open |

| TD-015 | Trophy count test fails in December 2026 | 05-kids-core | Christmas Cup 2026 is awarded for any visit in December 2026 (migration `kids_core`). Test was calendar-dependent | Medium | P2 | Open |

TD-009 and TD-010 are High: they stop the payment, webhook and cross-club isolation tests before their security assertions run.

TD-003 and TD-007 are Medium: while they fail, a real regression in "pending clubs cannot issue join codes" or "drafts stay hidden on the public page" would go unnoticed.

## Environment defects

| ID | Title | Status |
|---|---|---|
| ENV-001 | Local AI stand-in address not set in the QA environment (my configuration) | Fixed 2026-12-03, Champ Buddy test passed on rerun |
| ENV-002 | Local payment stand-in base URL missing `/v3` (my configuration) | Fixed 2026-12-03, payment tests 5/5 on rerun |

## Queries to the product owner

| ID | Question | Raised |
|---|---|---|
| Q-001 | After one visit a new kid holds 2 trophies (test expects 1). Is a second trophy on day one intended? | 2026-12-03. **Closed 2026-12-03**: owner expects one trophy, the next on another achievement. Investigation (local database, kid Ada) showed the two trophies are `welcome` and `christmas_cup_2026`; the second is the seasonal December 2026 trophy, which is another achievement. Product correct. Reclassified as TD-015 |
| Q-002 | Sign-up "Your name": the browser limits it to 80 characters but the server accepts 120. Intended? (raised by the test-case generator from `signUpSchema` and the form) | 2026-12-03. **Closed 2026-12-03**: owner confirms intended. Not a defect |
| Q-003 | Sign-up accepts a password of 8 spaces (not trimmed, meets the 8-character minimum). Acceptable? | 2026-12-03. **Closed 2026-12-03**: owner confirms acceptable. Not a defect |

## Observations (not defects)

| ID | Observation | Suggested priority |
|---|---|---|
| OBS-001 | A signed-in adult on the team invite page (`/join/<token>`) has no way to sign out or switch account | P3 |
| OBS-002 | **Withdrawn 2026-12-03.** First logged as an intermittent kid sign-out destination. Re-reading the Run 002 report showed the sign-out assertion (`03-auth.spec.ts:60`, lands on `/k/<club>`) passed; the failures were at line 62 and `04-isolation.spec.ts:44`, where a kid page opened without a valid session redirects to `/login?kid=1`. That redirect is consistent, by design, and already covered by TD-010. Error found during bot demo review | n/a |
| OBS-003 | Sign-up with an address Supabase rejects as invalid shows "We could not create your account. Please try again." instead of saying the email is not valid, so the user retries the same address | P3 |

## Product defects (security)

| ID | Title | Severity | Priority | Status |
|---|---|---|---|---|
| CHZ-SEC-001 | Sign-up reveals whether an email address is registered | Medium | P2 | Open |
| CHZ-SEC-002 | No Content-Security-Policy header on any page | Medium | P2 | Open |
| CHZ-SEC-003 | No throttle on sign-up; username sign-up bypasses Supabase's own limits | Medium | P2 | Open (confirmed on production, Run 009) |
| CHZ-SEC-004 | `approve_kid` reveals another club's kid state before checking the caller's role | Low | P3 | Open |
| CHZ-A11Y-001 | Public pages fail WCAG 2.1 AA checks (axe serious/critical): `/` 1 critical (list contains invalid children) plus colour contrast ×4, label-in-name mismatch, scrollable region not keyboard-reachable; `/clubs` colour contrast ×10; `/safety` colour contrast ×1. Evidence: [`automation/evidence/2026-12-03-champzz-axe.json`](../../automation/evidence/2026-12-03-champzz-axe.json) | Medium | P2 | Open |

### CHZ-SEC-001: Sign-up reveals whether an email address is registered

- **Environment:** production, https://champzz.vercel.app/signup, Chromium (Playwright), 2026-12-03 17:56 UTC
- **Steps:** 1. Open `/signup`. 2. Enter any name, a new username, the email of an existing account (test account `teacher.grace@example.com`) and a password. 3. Select Create account.
- **Expected:** The same response whether or not the email is registered (OWASP ASVS 4.0.3 V2.2 / V3 anti-enumeration; the login and password-reset forms already do this).
- **Actual:** "An account with that email already exists. Sign in instead, or reset your password."
- **Root cause:** `src/features/auth/server/actions.ts` checks `res.user.identities.length === 0`, which is how Supabase signals an existing account while deliberately returning a normal response, and turns it into an explicit message. The same applies to the `user_already_exists` branch.
- **Impact:** Anyone can test a list of emails to find which parents and staff use Champzz, then target them with phishing that mentions their child's club. On a children's platform that matters more than usual.
- **Suggested fix:** Return the same neutral message for new and existing emails ("Check your email to finish creating your account") and, for an existing account, send that address a "someone tried to sign up with your email" notice instead.
- **Evidence:** [screenshot](evidence/2026-12-03-live-signup-existing-email.png); Supabase auth log `user_repeated_signup` at 17:56:15 UTC.
- **Related, by design:** username sign-up says "That username is taken". Usernames must be unique and visible, so this is accepted, but it should be rate-limited (see the username sign-up rate-limit test in `07-security-assessment.md`).

### CHZ-SEC-002: No Content-Security-Policy header

- **Environment:** production, `/` and `/login`, 2026-12-03 17:49 UTC
- **Expected:** A CSP that limits script sources (OWASP ASVS V14.4.3).
- **Actual:** No `Content-Security-Policy` header. Other headers are good: HSTS with preload, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, a tight `Permissions-Policy`.
- **Impact:** Champzz shows text written by users (posts, journals, messages, concern notes). If an XSS bug ever slips in, there is no second line of defence.
- **Suggested fix:** Add a CSP in `next.config.ts` headers (start with `Content-Security-Policy-Report-Only`, using nonces for Next.js scripts), then enforce.
- **Evidence:** [headers](evidence/2026-12-03-security-headers-live.txt).

### CHZ-SEC-003: No throttle on sign-up; the username path bypasses Supabase's limits

- **Environment:** local staging, production build, 2026-12-03 18:30 UTC (Run 008)
- **Steps:** Submit the `/signup` form 40 times with new usernames and no email, 4 at a time.
- **Expected:** After a small number of sign-ups from one client in a short window, further attempts are refused or challenged (OWASP ASVS 4.0.3 V2.2.1, anti-automation; OWASP API4).
- **Actual:** 40 of 40 accounts created in 311 s, all inside one 5-minute window, no refusal.
- **Root cause:** `src/features/auth/server/actions.ts` creates username accounts with `supabaseAdmin().auth.admin.createUser(...)`. That is an admin call made with the service key, so Supabase's per-IP sign-up limit does not apply, and the app adds no limit of its own (the kid PIN path has one, `rate_limited` in the foundation migration; adult sign-up does not).
- **Impact:** Scripted creation of unlimited accounts and clubs: database growth, fake clubs listed on `/clubs`, and abuse of the 14-day trial.
- **Suggested fix:** Reuse the database throttle pattern from the kid PIN check (per IP and per time window) before `createUser`; add a bot challenge (for example Cloudflare Turnstile) to sign-up.
- **Production (Run 009):** 35 of 35 accounts created in 260 s from one client, 18:40–18:44 UTC; accounts deleted afterwards.
- **Evidence:** [local burst](evidence/2026-12-03-signup-burst-username-local.json), [production burst](evidence/2026-12-03-signup-burst-username-live.json).

### CHZ-SEC-004: approve_kid checks the kid's state before the caller's role

- **Environment:** production database API, 2026-12-03 19:04 UTC (Run 011), as QA Org Admin of club A
- **Steps:** Call `rpc/approve_kid` with the ID of an active kid in another club.
- **Expected:** `not_allowed`, the same answer whatever the kid's state (authorisation first).
- **Actual:** `kid_not_pending`. With an ID of a pending kid in another club, the function would go on to the role check and say `not_allowed`, so the two answers tell an outsider whether a kid is pending.
- **Root cause:** `supabase/migrations/20261125000100_foundation.sql:956-958`: the `status = 'pending'` lookup and its exception come before `app.has_org_role(...)`.
- **Impact:** Low. Kid IDs are random UUIDs and are never shown to other clubs, so an attacker needs a leaked ID first; nothing is changed. Fixing it removes an information oracle in a child-data system.
- **Suggested fix:** Look up the kid's `organization_id` without the status filter, check the role, then check `status = 'pending'`.
- **Evidence:** [evidence/2026-12-03-rpc-cross-club-live.json](evidence/2026-12-03-rpc-cross-club-live.json).
