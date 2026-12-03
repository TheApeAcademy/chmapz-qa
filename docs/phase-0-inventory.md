# Phase 0: Setup and inventory

Date: 2026-12-03. Everything below was observed in this session (repo contents, read-only SQL counts, Supabase and Vercel project listings). Nothing here is assumed.

## 1. Repositories

| Repo | What it actually contains | Last commit |
|---|---|---|
| `chmapz-qa` | This QA repo. Champzz docs (TC-001 to TC-042), Playwright smoke/auth specs, Spotify case study (SP-TC-001 to 017), roadmap, rules of engagement, HANDOFF.md | b8e7651 |
| `CHAMPZZ` | Next.js 16 + Supabase app. 15 migrations, 12 pgTAP test files, 14 Playwright e2e specs, seed scripts `scripts/test-club.sql` and `scripts/demo-clubs.sql` | b49f153, 2026-12-03 |
| `DOBERMAN-` | Vite + React app, Chrome extension (MV3, `<all_urls>`), 4 edge functions, 1 migration | 53b33b3, 2026-06-02 |
| `PM-PORTFOLIO-` | Personal PM portfolio site (React + Vite + Three.js). Not ApeAcademy | 3060a79 |
| `ZEBRAISH-` | Pitch decks, proposals, collaboration agreements (HTML, PDF, PPTX). Not a website codebase | 61eb0fc |
| `BANKYS-PORTFOLIO` | **The real Zebraish product** (confirmed by the product owner 2026-12-03). npm-workspace monorepo: `apps/studio` (public site, `/start` configurator, Flutterwave checkout, webhook, client tracker, collaborator dashboard), `apps/admin` (founder admin with MFA, payments, payouts, audit log, cron routes), `packages/lib` (auth, rate limit, contact), 42 Supabase migrations. Read-only clone in this session | 5363ec1, 2026-10-08 |

ApeAcademy code: `TheApeAcademy/DEPLOY-1` (confirmed by the product owner 2026-12-03): Vite + React app in `app/`, serverless `api/`, Supabase functions, browser extension. Last commit 3e719ba, 2026-04-11.

## 2. Live apps and backends

| Product | Front end | Backend (Supabase) | Status observed |
|---|---|---|---|
| Champzz | champzz.vercel.app (Vercel project `champzz`) | `champzz`, ACTIVE_HEALTHY | 22 auth users, 12 organisations (all demo clubs incl. test club `grace-kids-lekki`), 68 public tables, 18 migrations applied (latest 20261203154907) |
| DOBERMAN | doberman-kappa.vercel.app (Vercel projects `doberman`, `doberman.eec`) | `DOBERMAN`, ACTIVE_HEALTHY | 8 auth users, 30 public tables, 18 deployed edge functions |
| Zebraish | zebraish.com and www.zebraish.com (308 to apex), Vercel project `bankys-portfolio` (Next.js) | `zebraish` (`rxyqoaucuwdgpbzgfjqp`), INACTIVE (paused) | Front end domain attached. With the backend paused, every feature that reads the database (login, `/start`, `/track`, dashboards, checkout) is expected to fail on live. Not yet verified: no network access from this session. Admin app domain unknown |
| ApeAcademy | Several Vercel projects (`theapeacademy`, `the-ape-academy`, `the_ape_academy_v2`, others) | `theapeacademy`, INACTIVE | Being rebuilt; no code in this session |

Reachability from this cloud session: **blocked until 2026-12-03 17:25 UTC**, then opened by a dedicated QA environment. Checked at 17:26 UTC: champzz.vercel.app 200, doberman-kappa.vercel.app 200, zebraish.com 200, saucedemo.com 200, restful-booker /ping 201. Earlier: The session's network proxy refused HTTPS to champzz.vercel.app and doberman-kappa.vercel.app (CONNECT 403). The environment allowlist needs updating before any live UI, API or security test can run from here.

## 3. Early observations (not yet findings; to be verified in Phase 2)

1. **DOBERMAN repo has drifted from production.** Repo: 4 edge functions, 5 tables. Production: 18 edge functions, 30 tables. Test design from code alone would miss most of the attack surface. Endpoint inventory will come from the deployed function list plus traffic.
2. **Two diagnostic functions are deployed with JWT verification disabled:** `diag-eyes-keys` and `diag-hive-key`. Names suggest they report on API keys. Not called yet. Candidate for OWASP API2/API8 (broken auth / security misconfiguration).
3. **11 of 18 DOBERMAN functions have `verify_jwt: false`**, including the paid AI ones (`eyes-analyze`, `nose-analyze`, `brain-chat`, `news-verify`, `text-analyze`, `voice-analyze`, `scam-link-analyze`). If they do no auth check in code, anonymous users can spend the owner's Anthropic and Hive credits (OWASP API4: unrestricted resource consumption).
4. **Every DOBERMAN analysis call costs money** (Anthropic; `eyes-analyze` also Hive). Functional, rate-limit and load tests need a budget decision.
5. **Champzz has a full local stack** (Supabase CLI + Docker, fake Flutterwave, fake AI). This is the staging environment for any write, destructive or load test. Docker, Node 22, Java and Maven are available in this session.
6. Champzz repo already contains developer-side test evidence (`docs/LAUNCH-TEST-REPORT.md`: 1,041 pgTAP checks, 60 e2e). That is the product's own test suite, not this QA programme's. The portfolio will reference it but count only what this programme runs.

## 4. Staging proposal

| Product | Proposal |
|---|---|
| Champzz | Local Supabase stack from the repo migrations for all write, destructive, fuzz and load tests. Production used read-only plus UI tests with the existing test-club accounts. Optional later: a Supabase branch (paid) |
| DOBERMAN | Second Supabase project would exceed the free-plan cap. Proposal: test production with `qa-user-a` / `qa-user-b`, read-only SQL, no load. Paid endpoints called a capped number of times |
| Zebraish | Local Supabase stack from the 42 repo migrations for checkout, webhook, payouts and role tests. Live zebraish.com for read-only UI, SEO, a11y and performance once the backend is restored |
| ApeAcademy | Pending answer (where is the code) |

## 5. Blocked until answered

See the question list sent to the product owner on 2026-12-03.

## 6. Decisions log

| Date | Decision |
|---|---|
| 2026-12-03 | Zebraish tested as zebraish.com only; backend stays paused; admin app is code review only (real visitor data) |
| 2026-12-03 | Live accounts may be created on all owned apps; ZAP active scans and k6 allowed; `diag-*` functions may be called |
| 2026-12-03 | DOBERMAN test budget follows the app's own free-tier limits per QA user per day: 3 EYES, 3 NOSE, 10 BRAIN, 3 NEWS |
| 2026-12-03 | No Anthropic API key available: bots get an offline mode; AI mode marked Not run until a key exists |
| 2026-12-03 | DEPLOY-1 kept (it is the ApeAcademy codebase) |
| 2026-12-03 | Repository to be renamed `qa-engineering-portfolio` at the final roll-up |
| 2026-12-03 | Stale tests in the Champzz repo fixed now (test files only), on the working branch for owner review |
