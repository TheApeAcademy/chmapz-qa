# 03 - Test Cases: Champzz

Format: ID | Requirement | Priority | Preconditions | Steps | Expected result | Automation

## Authentication
TC-001 | REQ-02 | P2
Pre: valid adult test account
Steps: open /login, enter username + correct password, click Sign in
Expected: user lands on their role's home page
Automation: Playwright (role-login fixture)

TC-002 | REQ-02 | P2
Pre: none
Steps: open /login, enter a non-existent user + any password, click Sign in
Expected: an error is shown, user stays on /login, message does not reveal whether the user exists
Automation: Playwright

TC-003 | REQ-02 | P2
Pre: valid adult test account
Steps: enter correct username + wrong password
Expected: same error message as TC-002 (no user enumeration)
Automation: Playwright

TC-004 | REQ-01 | P1
Pre: valid kid test account
Steps: sign in with username + correct 4-picture sequence
Expected: kid lands on Champ Town
Automation: Playwright

TC-005 | REQ-01 | P1
Pre: valid kid test account
Steps: sign in with correct pictures in the wrong order
Expected: login rejected
Automation: Playwright

TC-006 | SEC-02 | P1
Pre: none
Steps: visit a role-protected page while signed out
Expected: redirect to /login, no data shown
Automation: Playwright

## Access control and isolation
TC-010 | SEC-01 | P1
Pre: leaders in Club A and Club B
Steps: as Club A user, request a Club B child/class/record by ID via API
Expected: 403/404, no Club B data returned
Automation: Playwright API

TC-011 | SEC-02 | P1
Pre: kid account
Steps: call teacher/leader endpoints with the kid's session
Expected: 403, no data
Automation: Playwright API

TC-012 | SEC-02 | P1
Pre: parent with child A; another family's child B in same club
Steps: parent requests child B's report/progress
Expected: denied
Automation: Playwright API

## Pickup and child safety
TC-020 | SEC-03 | P1
Steps: enter correct pickup code
Expected: child released, action logged
TC-021 | SEC-03 | P1
Steps: enter wrong code 5 times
Expected: locked; only Org Admin can release; event logged
TC-022 | SEC-03 | P1
Steps: wrong code attempts via API, repeatedly
Expected: rate limit/lockout holds server-side, not just in the UI
TC-023 | SEC-04 | P1
Steps: child uploads a photo; open its direct URL as a parent before approval
Expected: not accessible
TC-024 | SEC-05 | P1
Steps: teacher and parent request a child's journal entries
Expected: denied
TC-025 | SEC-06 | P1
Steps: submit an Ears for You message; inspect API responses
Expected: no child identity in any response

## Plans and functional
TC-030 | REQ-09 | P2
Steps: Starter-plan club tries to enable Champ Buddy
Expected: blocked
TC-031 | REQ-10 | P3
Steps: switch pricing currency NGN/GBP/USD/EUR/CAD
Expected: prices update correctly
TC-032 | REQ-08 | P2
Steps: toggle faith mode off
Expected: Faith Quest becomes Quest; Verse/Ark game names change; no religious content remains

## Non-functional
TC-040 | NFR-01 | P3 | Core pages usable at mobile width
TC-041 | NFR-03 | P3 | Little Champs mode has larger buttons
TC-042 | NFR-02 | P3 | Host mode continues when network is cut