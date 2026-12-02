# HANDOFF: continue exactly from here

Written 2026-12-02 by Claude for the next Claude. Read this whole file before replying. Do not re-ask for anything already answered here. Contains no secrets.

## 1. Who you are working with
- J0 (Joshua Bankole), final-year Cybersecurity student in Ibadan, Nigeria. Solo founder and freelance web developer (ApeAcademy, RB Studio, Zebraish).
- Style: direct, casual, peer-level. No filler, no hedging. ONE definitive recommendation, not a menu. Take initiative.
- Setup: Windows, PowerShell in the VS Code terminal, Node v26, Playwright + TypeScript.
- He is not fluent at writing code. You write the scripts; he decides what to test and must understand each script. Always give copy-paste terminal commands that create files, and explain every part.
- Review every script with him: what does it assert, can it pass while the feature is broken, does it fail when the app is broken on purpose.
- Secrets live only in .env (git-ignored). Never ask for or accept tokens or passwords in chat.
- Lessons from this project: never assume a file exists (verify with a command first), and never fill in test results he has not reported. Both went wrong once and were corrected.

## 2. Goal
Junior QA Tester / junior QA automation job at Ayesa, Madrid. Their postings list Selenium, Cypress, Cucumber, REST/API testing, PostgreSQL, Node.js, load testing, Scrum, JVM (Java only if a posting insists, and last). Senior postings need 3-5+ years, so they are a skills map, not the target. His edge: cybersecurity on top of automation.
Intel from a friend in a QA group: Selenium is in demand, and employers want proof you can work in a team (solo projects do not show that).

## 3. Repo
- GitHub: TheApeAcademy/chmapz-qa. Local: C:\Users\BANKOLE\Desktop\QA AUTOMATION ON CHAMPS\apeacademy-qa (run commands from this root).
- Champzz docs: docs\01-requirements.md, 02-test-plan.md, 03-test-cases.md (TC-001 to TC-042, IDs REQ/SEC/NFR).
- Champzz Playwright: smoke.spec.ts (10/10 passed), auth.setup.ts (saves sessions to playwright\.auth), fixtures\fixtures.ts (leaderPage, teacherPage, parentPage), auth.spec.ts (TC-002, TC-003, TC-006).
- Added 2026-12-02: docs\00-roadmap.md, docs\security\00-rules-of-engagement.md, docs\api\doberman-endpoints.md (empty template), docs\HANDOFF.md (this file).
- Spotify case study: case-studies\spotify\{docs, tests\api, evidence, bugs, reports} plus .env.example.
- First action in a new chat: run git status and git log --oneline -5 to see what is really committed.

## 4. State by project

### Champzz (MAIN project)
https://champzz.vercel.app. Multi-tenant kids' club / children's ministry platform. Roles: kid (picture password), teacher, leader/org admin, parent. Features: pickup codes with 5-try lockout, private journals, photo approval, anonymous Ears for You, Champ Buddy AI (Pro plan). Backend is Supabase (Postgres). About to launch. DO NOT launch before the P1 security tests are done. Real kids' safety is at stake.
Test data: a test club with fake leader, teacher, parent accounts, plus a second club for isolation tests. Credentials only in .env.
STILL PENDING from J0 (never answered, he switched to Spotify):
1. Results of npx playwright test --ui, especially the three "[role] landed on:" lines (leader, teacher, parent), and whether auth.spec.ts passes.
2. Exact error text after a wrong password, and whether it is identical for an unknown email (user-enumeration check).
3. Kid picture-password login: URL, screen description, how many pictures, what happens after a wrong pick (for TC-004, TC-005).
Then: fix failing auth tests, write TC-003/004/005 with real values, review auth.spec.ts with him. Break tests on the test side only, never edit production.

### Doberman (API + security training target)
https://doberman-kappa.vercel.app/ is J0's platform with lots of APIs. Chosen for full API training, then security testing. A Supabase project named DOBERMAN exists (probably its backend, unconfirmed). J0 was creating accounts: a main one plus two QA users (qa-user-a, qa-user-b) for IDOR and role tests. docs\api\doberman-endpoints.md is an empty template waiting for his findings.

### Spotify case study (secondary: documentation + manual testing, API parked)
Scope: documentation, manual testing as a normal user on his own account, API tests against the official Web API with his own developer app only. NO attack-style testing, brute force, load testing, or UI automation of the web player or login. Security only through Spotify's official bug bounty program and its scope. API work is parked for now.
State: 01-requirements.md and 02-test-plan.md were missing and were rebuilt (SP-REQ IDs, DRAFT), committed and pushed (e4b13ee). 04-test-cases.md holds SP-TC-001 to 017 (manual); the 17 came from Claude's checklist and J0 executed them himself.
J0's reported results: all passed except SP-TC-012, which is pending (symbols and emoji check not reported). Observations: 003 no skip cap seen, about 35 skips then it returned to the original song (likely playlist wrap-around, unconfirmed); 004 Previous restarts the song first; 009 occasional lag moving playback laptop to phone, cause unknown; 012 name limit 100 chars, description 300, long names show truncated; 013/014 phone keeps playing from cache for a while, desktop stops at once and resumes when the network returns; 016 duplicate blocked with "already in playlist"; 017 laptop + phone: one must stop; phone + phone: both play at once but only the same music. No defects found so far.
Commands were given to set the statuses, append an execution log, and add batch 2 (SP-REQ-012 to 019, SP-TC-018 to 030). J0 has not confirmed running them. Verify with Select-String on 04-test-cases.md.
Still owed by J0: Free vs Premium plan (never answered), SP-TC-012 symbols/emoji result, playlist length for 003, results for batch 2.

## 5. Supabase (connector works but is flaky)
Free plan cap: 2 active projects. Projects: champzz, DOBERMAN, zebraish, theapeacademy, esntl, TheApeAcademy's Project, ajo-platform, mfm-childrens-ministry, this-or-that. Use list_projects for IDs.
Last known (2026-12-02): DOBERMAN active, zebraish paused (INACTIVE), champzz restore accepted and COMING_UP (final status unconfirmed, connector stopped responding). Verify first.
Swap procedure: pause one active project, WAIT until get_project shows INACTIVE (PAUSING still counts against the cap and a restore fails with a limit error), then restore, then poll get_project until ACTIVE_HEALTHY (takes a few minutes). Warn J0 that pausing takes that app's backend offline. Restoring Champzz and Doberman together means Zebraish stays paused.
Champzz SQL checks are read-only and only on the test club. No write SQL on real data.

## 6. Roadmap
- Phase 0: close-outs (Champzz auth tests, Spotify batch 2 + 012)
- Phase 1: API testing on Doberman (endpoint discovery, Postman, Playwright request tests, schema checks, read-only SQL checks on the Champzz test club)
- Phase 1.5: Selenium + Cucumber in TypeScript (3 Gherkin scenarios on Champzz login)
- Phase 2: Security. Doberman (OWASP API Top 10), then Champzz (club isolation, role matrix, pickup-code lockout, picture-password rate limiting, private journals, photo approval bypass, anonymous Ears leak, Champ Buddy AI safety, Supabase row-level security, photo storage access). P1 security = launch gate.
- Phase 3: non-functional (small k6, mobile, accessibility, performance, offline host mode)
- Phase 4: one Cypress spec, Scrum vocabulary, Jira and TestRail-style writing
- Phase 5: GitHub Actions, release report, README, CV bullets
- Team workflow track throughout: GitHub Issues, branches + PRs, Jira sprints, standup notes, retro.
Full detail: docs\00-roadmap.md.

## 7. Immediate next step
Lesson 1: API discovery on Doberman. J0 uses a test account, opens DevTools > Network > Fetch/XHR, uses every feature once, tries /openapi.json, /docs, /swagger, and fills docs\api\doberman-endpoints.md. He sends method, path, status, body keys (NO tokens), and whether Doberman has login.
Then you write his first Playwright request tests in tests\api against Doberman: status, body, schema, headers, auth, negative cases, setup and cleanup. Explain each assertion, then prove each test fails when a request is broken on purpose.

## 8. Rules
Security testing only on apps he owns (Champzz, Doberman, his own Zebraish properties) or has written permission for, test accounts only, no real children's data, no flooding of production, no touching hosting or database platforms or the AI provider. Spotify: official bug bounty scope only. Full text: docs\security\00-rules-of-engagement.md.
