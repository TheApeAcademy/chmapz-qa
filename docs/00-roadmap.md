# Roadmap: QA Automation + API + Security (target: Ayesa junior QA / QA automation)

Rule: Playwright + TypeScript stays the main tool. Everything below produces evidence in this repo.

## Phase 0: Close-outs
- Champzz: role login results, wrong-password error text, kid picture-password screen, finish auth tests (TC-002 to TC-006)
- Spotify: execute SP-TC-018 to 030, finish SP-TC-012
- Done when: auth.spec.ts green, every auth test checked by breaking it on purpose

## Phase 1: API testing (Doberman first)
- Learn: HTTP methods, status codes, headers, auth (cookies, bearer tokens), JSON, idempotency, pagination
- Do: 1) discover endpoints with DevTools Network tab and docs/api/doberman-endpoints.md
      2) Postman collection with environments, variables and a Tests tab
      3) Playwright request tests: status, body, schema, headers, auth, negative cases, setup and cleanup, chained calls
      4) PostgreSQL: read-only SQL checks on the Champzz test club data via Supabase SQL editor, verifying what the app saved
- Deliverables: endpoint inventory, exported Postman collection, 25+ API tests in tests/api, 3 API bug reports
- Done when: API tests run from one command and fail when I break a request on purpose

## Phase 2: Security (own apps only, see 00-rules-of-engagement.md)
- Doberman (API security, OWASP API Top 10): broken object-level access (IDOR), broken authentication, excessive data in responses, rate limiting, mass assignment, CORS and security headers, verbose errors, hidden or old endpoints, secrets in the client bundle
- Champzz (child safety, P1 launch gate): club isolation, role access matrix, pickup-code lockout (5 tries), picture-password rate limiting, private journals, photo approval bypass, anonymous Ears (does any response reveal the author), Champ Buddy AI (prompt injection, inappropriate output, personal data), Supabase row-level security and photo storage access
- Tools: browser DevTools, Burp Suite Community, OWASP ZAP baseline scan, Playwright request
- Deliverables: security test cases (SEC IDs), findings log with severity, retest evidence
- Done when: every P1 SEC test is executed, every finding fixed or accepted in writing, retested

## Phase 3: Non-functional
- k6 small load test (low volume, own app), Playwright mobile viewports, axe accessibility checks, Lighthouse performance
- Offline host mode checks on Champzz

## Phase 4: Ayesa stack exercise
- Selenium (JavaScript/TypeScript bindings) + Cucumber (cucumber-js) on Champzz login: 3 scenarios in Gherkin
- One Cypress spec on a Champzz page
- Scrum vocabulary one-pager: sprint, backlog, story, acceptance criteria, definition of done, standup, retro
- Jira free project for bugs, TestRail-style test cases
- Java: only if the specific posting demands it, and last

## Phase 5: Ship
- GitHub Actions running Playwright + API tests, HTML report, release report, README, 6 CV bullets with real numbers

## Updates 2026-12-02
- Phase 1.5 (new): Selenium + Cucumber moved up to right after Phase 1 (API). Use selenium-webdriver and cucumber-js in TypeScript on Champzz login, 3 Gherkin scenarios. No Java unless a posting demands it. Reason: Selenium is in Ayesa's Madrid posting and a friend in a QA group says it is in demand.
- Team workflow track (runs through all phases): GitHub Issues for every bug and test task, feature branches + pull requests with a self-review checklist, Jira free project with 2-week sprints, daily standup note, retro doc, definition of done. Ask a friend to review one PR. Add a "How I work" section to the README. Reason: solo projects do not prove teamwork, and employers ask for it.
- P1 security tests on Champzz remain the launch gate.
