# Test cases: Champzz adult sign-up (/signup)

Source of the rules: CHAMPZZ src/features/auth/server/actions.ts (signUpSchema, signUp, safeNext) and src/app/signup/page.tsx (form fields), read on 2026-12-03. Code reading, not reproduced.

- The server validates fullName, username, email and password with zod 4.6.7 and shows only the first error (parsed.error.issues[0]). Cases change one field at a time; the other fields hold valid values.
- Client/server mismatch: the Your name input has maxLength=80 in page.tsx, the server allows 120. Lengths 81 to 120 can only be sent by bypassing the browser (e.g. a direct form post).
- The password input has minLength=8 in the browser too, so short passwords are first stopped by the browser; the server message is only seen when the browser check is bypassed.
- tooLong messages are zod defaults (not customised), so the text is not checked.

## Summary

| Technique | Cases |
|---|---|
| Equivalence partitioning (EP) | 33 |
| Boundary value analysis (BVA) | 22 |
| Decision table (DT) | 7 |
| Pairwise (all-pairs) combinations (PW) | 9 |
| **Total** | **71** |

Open questions for the product owner: 2.

## Equivalence partitioning

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| CHZ-SU-EP-001 | Your name | typical valid value | "Ada␣Okafor" (10 chars) | Accepted | P1 |
| CHZ-SU-EP-002 | Your name | empty (required) | "" (empty) | Rejected: "Please enter your name." | P2 |
| CHZ-SU-EP-003 | Your name | spaces only | "␣␣␣" (3 chars) | Rejected: "Please enter your name." | P2 |
| CHZ-SU-EP-004 | Your name | valid value with surrounding spaces | "␣␣Ada␣Okafor␣␣" (14 chars) | Accepted | P1 |
| CHZ-SU-EP-005 | Your name | far below the minimum length | "A" (1 char) | Rejected: "Please enter your name." | P2 |
| CHZ-SU-EP-006 | Your name | far above the maximum length | "AdaokfrAdaok…" (130 chars) | Rejected (too long) | P2 |
| CHZ-SU-EP-007 | Username | typical valid value | "qa_ada.01" (9 chars) | Accepted | P1 |
| CHZ-SU-EP-008 | Username | empty (required) | "" (empty) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-009 | Username | spaces only | "␣␣␣" (3 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-010 | Username | valid value with surrounding spaces | "␣␣qa_ada.01␣␣" (13 chars) | Accepted | P1 |
| CHZ-SU-EP-011 | Username | upper-case letters (lower-cased before checking) | "QA_ADA.01" (9 chars) | Accepted | P1 |
| CHZ-SU-EP-012 | Username | character not allowed ("-") | "qa_a-a.01" (9 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-013 | Username | far below the minimum length | "q" (1 char) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-014 | Username | far above the maximum length | "qa_user.0123…" (34 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-015 | Username | space inside (not removed by trim) | "qa␣ada" (6 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-016 | Username | non-ASCII letter | "qa_adé" (6 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-EP-017 | Email (optional) | valid address | "qa.ada@example.org" (18 chars) | Accepted | P1 |
| CHZ-SU-EP-018 | Email (optional) | empty (optional) | "" (empty) | Accepted | P1 |
| CHZ-SU-EP-019 | Email (optional) | no @ | "qa.user.example.com" (19 chars) | Rejected: "Please enter a valid email." | P2 |
| CHZ-SU-EP-020 | Email (optional) | nothing before @ | "@example.com" (12 chars) | Rejected: "Please enter a valid email." | P2 |
| CHZ-SU-EP-021 | Email (optional) | nothing after @ | "qa.user@" (8 chars) | Rejected: "Please enter a valid email." | P2 |
| CHZ-SU-EP-022 | Email (optional) | no top-level domain | "qa.user@example" (15 chars) | Rejected: "Please enter a valid email." | P2 |
| CHZ-SU-EP-023 | Email (optional) | space inside | "qa␣user@example.com" (19 chars) | Rejected: "Please enter a valid email." | P2 |
| CHZ-SU-EP-024 | Password | typical valid value | "correct-horse-battery" (21 chars) | Accepted | P1 |
| CHZ-SU-EP-025 | Password | empty (required) | "" (empty) | Rejected: "Use at least 8 characters." | P2 |
| CHZ-SU-EP-026 | Password | spaces only (not trimmed) | "␣␣␣␣␣␣␣␣" (8 chars) | Accepted | P1 |
| CHZ-SU-EP-027 | Password | far below the minimum length | "P" (1 char) | Rejected: "Use at least 8 characters." | P2 |
| CHZ-SU-EP-028 | Password | far above the maximum length | "Pa55word!Pa5…" (138 chars) | Rejected (too long) | P2 |
| CHZ-SU-EP-029 | next (hidden redirect target) | none | "" (empty) | Accepted; after sign-up goes to /onboarding | P1 |
| CHZ-SU-EP-030 | next (hidden redirect target) | same-site path | "/clubs" (6 chars) | Accepted; after sign-up goes to /clubs | P1 |
| CHZ-SU-EP-031 | next (hidden redirect target) | protocol-relative URL (open redirect attempt) | "//evil.example" (14 chars) | Ignored; goes to /onboarding, never to evil.example | P1 |
| CHZ-SU-EP-032 | next (hidden redirect target) | backslash trick | "/\evil.example" (14 chars) | Ignored; goes to /onboarding | P1 |
| CHZ-SU-EP-033 | next (hidden redirect target) | absolute URL | "https://evil.example/" (21 chars) | Ignored; goes to /onboarding | P1 |

## Boundary value analysis

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| CHZ-SU-BVA-001 | Your name | length 1 (just below minimum) | "A" (1 char) | Rejected: "Please enter your name." | P2 |
| CHZ-SU-BVA-002 | Your name | length 2 (at minimum) | "Ad" (2 chars) | Accepted | P2 |
| CHZ-SU-BVA-003 | Your name | length 3 (just above minimum) | "Ada" (3 chars) | Accepted | P2 |
| CHZ-SU-BVA-004 | Your name | length 119 (just below maximum) | "AdaokfrAdaok…" (119 chars) | Accepted | P2 |
| CHZ-SU-BVA-005 | Your name | length 120 (at maximum) | "AdaokfrAdaok…" (120 chars) | Accepted | P2 |
| CHZ-SU-BVA-006 | Your name | length 121 (just above maximum) | "AdaokfrAdaok…" (121 chars) | Rejected (too long) | P2 |
| CHZ-SU-BVA-007 | Your name | length 2 after trimming, 4 before | "␣Ad␣" (4 chars) | Accepted | P2 |
| CHZ-SU-BVA-008 | Your name | length 1 after trimming, 3 before | "␣A␣" (3 chars) | Rejected: "Please enter your name." | P2 |
| CHZ-SU-BVA-009 | Username | length 2 (just below minimum) | "qa" (2 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-BVA-010 | Username | length 3 (at minimum) | "qa_" (3 chars) | Accepted | P2 |
| CHZ-SU-BVA-011 | Username | length 4 (just above minimum) | "qa_u" (4 chars) | Accepted | P2 |
| CHZ-SU-BVA-012 | Username | length 23 (just below maximum) | "qa_user.0123456789qa_us" (23 chars) | Accepted | P2 |
| CHZ-SU-BVA-013 | Username | length 24 (at maximum) | "qa_user.0123456789qa_use" (24 chars) | Accepted | P2 |
| CHZ-SU-BVA-014 | Username | length 25 (just above maximum) | "qa_user.0123…" (25 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-BVA-015 | Username | length 3 after trimming, 5 before | "␣qa_␣" (5 chars) | Accepted | P2 |
| CHZ-SU-BVA-016 | Username | length 2 after trimming, 4 before | "␣qa␣" (4 chars) | Rejected: "Usernames are 3 to 24 letters, numbers, dots or underscores." | P2 |
| CHZ-SU-BVA-017 | Password | length 7 (just below minimum) | "Pa55wor" (7 chars) | Rejected: "Use at least 8 characters." | P2 |
| CHZ-SU-BVA-018 | Password | length 8 (at minimum) | "Pa55word" (8 chars) | Accepted | P2 |
| CHZ-SU-BVA-019 | Password | length 9 (just above minimum) | "Pa55word!" (9 chars) | Accepted | P2 |
| CHZ-SU-BVA-020 | Password | length 127 (just below maximum) | "Pa55word!Pa5…" (127 chars) | Accepted | P2 |
| CHZ-SU-BVA-021 | Password | length 128 (at maximum) | "Pa55word!Pa5…" (128 chars) | Accepted | P2 |
| CHZ-SU-BVA-022 | Password | length 129 (just above maximum) | "Pa55word!Pa5…" (129 chars) | Rejected (too long) | P2 |

## Decision table: Sign-up outcome

Source: signUp() in actions.ts. Username-taken handling on the email path is not in signUp().

Full table (16 combinations):

| # | Email given | Username taken | Email registered | Email send limit hit | Status | Rule | Outcome |
|---|---|---|---|---|---|---|---|
| 1 | Y | Y | Y | Y | rule | R3 | "An account with that email already exists. Sign in instead, or reset your password." (CHZ-SEC-001: reveals the address is registered) |
| 2 | Y | Y | Y | N | rule | R3 | "An account with that email already exists. Sign in instead, or reset your password." (CHZ-SEC-001: reveals the address is registered) |
| 3 | Y | Y | N | Y | gap | - | not specified |
| 4 | Y | Y | N | N | gap | - | not specified |
| 5 | Y | N | Y | Y | rule | R3 | "An account with that email already exists. Sign in instead, or reset your password." (CHZ-SEC-001: reveals the address is registered) |
| 6 | Y | N | Y | N | rule | R3 | "An account with that email already exists. Sign in instead, or reset your password." (CHZ-SEC-001: reveals the address is registered) |
| 7 | Y | N | N | Y | rule | R4 | "Too many emails just now. Wait a minute, then try again." |
| 8 | Y | N | N | N | rule | R5 | "We sent a confirmation link to <email>..." (or redirect, if Supabase returns a session) |
| 9 | N | Y | Y | Y | impossible | - | cannot happen |
| 10 | N | Y | Y | N | impossible | - | cannot happen |
| 11 | N | Y | N | Y | impossible | - | cannot happen |
| 12 | N | Y | N | N | rule | R2 | "That username is taken. Try another." |
| 13 | N | N | Y | Y | impossible | - | cannot happen |
| 14 | N | N | Y | N | impossible | - | cannot happen |
| 15 | N | N | N | Y | impossible | - | cannot happen |
| 16 | N | N | N | N | rule | R1 | Account created and signed in; redirect to next or /onboarding |

Test cases (one per rule, plus each gap or conflict):

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| CHZ-SU-DT-001 | Sign-up outcome | Rule R1 | Email given=N, Username taken=N, Email registered=N, Email send limit hit=N | Account created and signed in; redirect to next or /onboarding | P1 |
| CHZ-SU-DT-002 | Sign-up outcome | Rule R2 | Email given=N, Username taken=Y, Email registered=N, Email send limit hit=N | "That username is taken. Try another." | P1 |
| CHZ-SU-DT-003 | Sign-up outcome | Rule R3 (covers 4 combinations; one tested) | Email given=Y, Username taken=N, Email registered=Y, Email send limit hit=N | "An account with that email already exists. Sign in instead, or reset your password." (CHZ-SEC-001: reveals the address is registered) | P1 |
| CHZ-SU-DT-004 | Sign-up outcome | Rule R4 | Email given=Y, Username taken=N, Email registered=N, Email send limit hit=Y | "Too many emails just now. Wait a minute, then try again." | P1 |
| CHZ-SU-DT-005 | Sign-up outcome | Rule R5 | Email given=Y, Username taken=N, Email registered=N, Email send limit hit=N | "We sent a confirmation link to <email>..." (or redirect, if Supabase returns a session) | P1 |
| CHZ-SU-DT-006 | Sign-up outcome | Gap: no rule covers this combination | Email given=Y, Username taken=Y, Email registered=N, Email send limit hit=Y | QUESTION: outcome not specified; ask the product owner | P1 |
| CHZ-SU-DT-007 | Sign-up outcome | Gap: no rule covers this combination | Email given=Y, Username taken=Y, Email registered=N, Email send limit hit=N | QUESTION: outcome not specified; ask the product owner | P1 |

## Pairwise (all-pairs) combinations: Sign-up environments

Parameters: browser (3), device (2), email (2), next (3). All combinations: 36. Pairwise: **9** rows cover every allowed pair of values.

| ID | browser | device | email | next |
|---|---|---|---|---|
| CHZ-SU-PW-001 | chromium | Pixel 7 | given | none |
| CHZ-SU-PW-002 | chromium | Desktop 1280x720 | blank | /clubs |
| CHZ-SU-PW-003 | firefox | Pixel 7 | blank | //evil.example |
| CHZ-SU-PW-004 | firefox | Desktop 1280x720 | given | none |
| CHZ-SU-PW-005 | webkit | Pixel 7 | given | /clubs |
| CHZ-SU-PW-006 | webkit | Desktop 1280x720 | blank | none |
| CHZ-SU-PW-007 | chromium | Desktop 1280x720 | given | //evil.example |
| CHZ-SU-PW-008 | firefox | Pixel 7 | given | /clubs |
| CHZ-SU-PW-009 | webkit | Pixel 7 | given | //evil.example |

## Questions for the product owner

- CHZ-SU-DT-006 (Sign-up outcome): Gap: no rule covers this combination, input Email given=Y, Username taken=Y, Email registered=N, Email send limit hit=Y. outcome not specified; ask the product owner
- CHZ-SU-DT-007 (Sign-up outcome): Gap: no rule covers this combination, input Email given=Y, Username taken=Y, Email registered=N, Email send limit hit=N. outcome not specified; ask the product owner
