# Champzz: Test strategy

How Champzz is tested and why. The plan with dates, scope and criteria is in [`02-test-plan.md`](02-test-plan.md).

## 1. What drives the strategy

Champzz stores children's data for many separate organisations in one database. The two failures that would end the product are **one club seeing another club's children** (R1) and **a child's private content reaching the wrong adult** (R2, R5). Payments (R7) come next, because a forged or doubled payment costs money and trust. The strategy therefore spends most effort on access control and isolation, at every layer where it is enforced, and on the payment paths. Features such as games and trophies get solid but lighter coverage.

Risk list and ranking: [`00-product-analysis.md`](00-product-analysis.md) section 7.

## 2. Where access is enforced, and how each layer is tested

Access in Champzz is checked in three places. A defect in any one of them is only safe if the next one holds, so each is tested on its own:

| Layer | Mechanism | How it is tested | Evidence |
|---|---|---|---|
| Pages and server actions | `requireOrgRole(slug, roles)` returns 404 for the wrong role; the kids' area has its own guard | Role matrix: 27 pages × 4 callers on production; product E2E per role | Runs 006, 012 |
| Database API | Row-level security on all 68 tables; column-level grants on billing fields | 68 tables read as anonymous and as two club admins; cross-club writes; escalation on billing fields; all on production with QA accounts | Run 010 |
| Database functions | 74 `security definer` functions check the caller themselves | 27 functions called with other clubs' IDs, with checksums before and after | Run 011 |
| Database, all of the above | Policies, grants, triggers, limits | Product pgTAP suite, 1,142 checks | Run 003 |

The browser never calls the database directly (no Supabase key in the front-end bundle), so the API tests above use the project's publishable key and real user tokens. This tests the database as a second line of defence, as an attacker with a leaked token would see it.

## 3. Test levels

| Level | Tool | Runs where | Owner of the tests |
|---|---|---|---|
| Database (unit and integration) | pgTAP via `supabase test db` | Local staging | Product repo; maintained here |
| End-to-end UI | Playwright (TypeScript), Pixel 7 profile, 1 worker | Local staging with payment and AI stand-ins | Product repo; maintained here |
| API and security | Node scripts in `automation/probes/` (Playwright for browser steps, `fetch` for the REST API) | Production, QA accounts only | This repo |
| Non-functional | Lighthouse, axe, k6 (10 virtual users maximum) | Production public pages | This repo |
| Manual and exploratory | Browser, phone | Production | Product owner (manual cases), this programme (exploratory) |

## 4. Environments

| Environment | What it is | Used for |
|---|---|---|
| Local staging | Supabase CLI stack built from the repo's migrations (Docker), production build of the app, fake Flutterwave and fake AI on `localhost:3999` | Everything that writes, deletes, floods or needs a payment: pgTAP, E2E, sign-up burst rehearsal |
| Production | https://champzz.vercel.app, Supabase `champzz` (eu-west-1) | Read-only checks, tests with dedicated QA accounts and QA clubs, approved light load |

Rules for production (from the rules of engagement and the owner's approvals on 2026-12-03): own QA accounts only, named `qa_*`; every account and club created is listed in the execution log; anything that floods (the sign-up burst) needs explicit approval and is cleaned up afterwards; destructive calls target QA clubs only; SQL against production is read-only except for documented cleanup.

## 5. Test design techniques used

| Technique | Where |
|---|---|
| Risk-based prioritisation | P1 for isolation, child safety, payments; P2/P3 for the rest (`03-test-cases.md`) |
| Access-control matrix (role × resource) | Role matrix, Run 012; RLS read matrix, Run 010 |
| Negative and abuse cases | Forged webhooks, cross-club IDs, billing escalation, sign-up flood, enumeration |
| Boundary values | Kid limit at the plan cap including concurrent registrations; 5 wrong PINs; daily point caps |
| State transitions | Club lifecycle trial → active → grace → read-only; kid new → confirmed; invite open → used |
| Before/after checksums | Every write-type security test on production (Run 011) |
| Exploratory testing | Sign-up enumeration and the email-domain behaviour were found this way (Run 007) |

## 6. Defect handling

Every failure is triaged before it is reported: **test defect** (the test is wrong or stale), **environment defect** (my configuration), or **product defect**. This mattered on this product: of the first 21 failures, all 21 were test or environment defects, not product bugs (`05-defects.md` TD-001 to TD-015, ENV-001, ENV-002). Two early suspicions of product bugs were withdrawn after investigation, and the withdrawal is recorded: Q-001 (a seasonal trophy count, really a date-dependent test, TD-015) and "new email sign-up fails on production" (the auth log showed Supabase rejecting the `example.com` test domain; only a small UX issue remains, OBS-003). Severity and priority follow [`docs/severity-priority.md`](../../docs/severity-priority.md).

## 7. Automation approach

- Keep the product's own suites green and trusted first (stale tests fixed, Run 006: 60 of 60).
- Security probes are small, readable scripts that produce JSON evidence; each has one purpose and can be re-run.
- No test depends on another's data on production; QA clubs are created through the real UI.
- The bug-report bot (`bots/bug-report-bot`) turns failed runs into defect reports; on Run 002 it grouped 14 failures into the same 10 root causes as the manual triage.

## 8. What is deliberately not tested

| Not tested | Why |
|---|---|
| Real Flutterwave payments on production | Costs money; covered by the stand-in on staging plus live negative webhook checks |
| Real Anthropic calls for Champ Buddy | No API key; covered by the AI stand-in, which also proves names are stripped and distress is diverted |
| Heavy load on production | Rules of engagement; k6 capped at 10 virtual users |
| Email delivery content | Supabase rejects test domains; the owner runs one real-email sign-up manually |
