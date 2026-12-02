# Test Plan: Spotify (case study)

## 1. Objective
Practice end-to-end QA on a product I don't own: requirements, exploratory testing, test cases, API automation, bug reporting. Project is for learning and portfolio. Champzz remains the main project.

## 2. Scope
In: manual testing as a normal user on my own account; API tests against the official Web API with my own developer app.
Out: anything in the out-of-scope list in 01-requirements.md.

## 3. Approach
| Level | How | Tool |
|-------|-----|------|
| Exploratory | Timeboxed sessions with charters | 03-exploratory-notes.md |
| Manual test cases | Written from requirements, each mapped to an SP-REQ ID | 04-test-cases.md |
| API tests | Playwright request context against the official Web API | tests/api |

## 4. Environment
Platform and plan: (fill in after Session 1). Credentials in .env, git-ignored. No secrets in repo or chat.

## 5. Entry / exit criteria
Entry: requirements drafted, developer app created.
Exit: every SP-REQ has at least one test; P1 tests executed; findings and bugs documented; summary report written.

## 6. Risks
- Free plan limits are business rules, not bugs; classify carefully.
- Developer app limits may restrict which endpoints I can test; document what is blocked.
- Spotify changes behavior over time; results are dated.

## 7. Deliverables
Requirements, exploratory notes, test cases, API tests, bug reports, final report.
