# 02 - QA Strategy and Test Plan
# 02 - QA Strategy and Test Plan: Champzz

## 1. Objective
Verify Champzz is safe, correct and ready to launch for kids' clubs, with
special focus on child-safety promises and club data separation.

## 2. Scope
In scope: public site, signup/login (adult + kid), role-based access,
check-in/pickup, classes, points/leaderboards, plan gating, API endpoints,
security of the above, mobile layout.
Out of scope (for now): Champ Buddy AI conversation quality, "coming soon"
features (card payments, Bible World Map, Talk to the crew).

## 3. Test types and order
1. Automation (Playwright + TypeScript): smoke, auth, role flows
2. API testing (Playwright request): endpoints, status codes, auth, data
3. Security: access control, tenant isolation, brute force, data privacy
4. Non-functional: mobile, accessibility, performance, offline host mode
5. Regression via CI/CD (GitHub Actions)

## 4. Tools
Playwright, TypeScript, VS Code, Thunder Client / Postman, Burp Suite
Community, Browser DevTools, GitHub + GitHub Actions

## 5. Test environment
- Production URL: https://champzz.vercel.app
- Dedicated test club with fake kids and fake accounts: 1 leader,
  1 teacher, 1 parent, 1 kid (+ a second club for isolation tests)
- Credentials stored in .env, never committed
- Browsers: Chromium first; Firefox/WebKit and mobile viewport later
- Open question: separate staging database? (see 01-requirements.md)

## 6. Risk-based priorities
P1: club isolation (SEC-01), role access (SEC-02), pickup code lockout
    (SEC-03), picture-password rate limiting, private data (SEC-04/05/06)
P2: auth flows, check-in, points, plan gating, CSV export
P3: mobile, accessibility, performance, offline host mode

## 7. Entry criteria
Test club and role accounts exist; app deployed and reachable.

## 8. Exit criteria (release gate)
- All P1 tests executed, zero open Critical or High defects
- All P2 tests executed, no open High defects without a documented workaround
- Smoke suite green in CI

## 9. Defect severity
- Critical: child safety or data exposure, or app unusable
- High: core feature broken, no workaround
- Medium: feature broken, workaround exists
- Low: cosmetic or minor

## 10. Risks
- Testing on production could affect real data (mitigation: isolated test club)
- No staging environment (to confirm)
- Solo tester, so limited device coverage

## 11. Deliverables
01-requirements, 02-test-plan, 03-test-cases, automated suites in /tests,
bug reports in /docs/bug-reports, 05-release-report