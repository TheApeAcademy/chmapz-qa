# Champzz: Interview questions with model answers

Ten questions an interviewer could ask about this project. Each answer uses what was actually done, with the run or file to point to. Practise saying them out loud in your own words; numbers should come out without looking.

---

### 1. "Walk me through how you tested a multi-tenant application."

Start from where isolation is enforced. Champzz checks access in three places: page guards in Next.js, row-level security on 68 tables, and 74 database functions that bypass RLS and must check the caller themselves. A test on only one layer leaves the others unproven, so I tested each separately on production with two QA clubs I created through the real UI:

- **Pages:** a role matrix of 27 pages against 4 callers, 108 checks, all as the code says (Run 012).
- **Tables:** every table read as anonymous and as both club admins, with 0 rows from another club (Run 010).
- **Functions:** 27 functions called with other clubs' IDs. 26 refused, and nothing changed according to checksums taken before and after (Run 011).

### 2. "You found 21 failing tests on day one. Were those bugs?"

No, and proving that was the work. I triaged every failure into test defect, environment defect or product defect. All 21 were stale tests or my own environment configuration. Examples: the product changed new clubs to start active on a trial, but the tests still expected "pending"; a test counted trophies without allowing for the seasonal Christmas Cup in December. I fixed the tests (not the product), and the suites went to 1,142 of 1,142 database checks and 60 of 60 end-to-end. The point: a red build is information to investigate, not a bug count.

### 3. "Tell me about a bug you found."

CHZ-SEC-001. The sign-up form says "An account with that email already exists" when you enter a registered email. On a children's platform, that lets anyone check whether a given parent uses the product, which helps targeted phishing. I confirmed it on production, then found the root cause in the code: the server turns Supabase's deliberately vague response (a user with no identities) into an explicit message. The login and password-reset forms already avoid this. Fix: same neutral message for both cases, plus a notice email to the real owner.

### 4. "How do you decide severity?"

By impact and likelihood against written definitions (`docs/severity-priority.md`), not by how alarming the finding sounds. The sign-up throttle bypass (CHZ-SEC-003) is Medium: 35 accounts in 260 seconds on production is real abuse potential, but it exposes no data. The `approve_kid` information leak (CHZ-SEC-004) is Low: the answer differs for another club's kid, but kid IDs are random UUIDs that are never shown outside their club, so exploiting it needs a leaked ID first.

### 5. "How do you test safely on production?"

Five rules, all documented in the test plan:

1. Use only QA accounts I created, named `qa_*` and listed in the plan.
2. Point destructive calls only at my own QA club.
3. Take an md5 checksum of every target row before and after write-type tests. In Run 011 all 16 matched.
4. Get owner approval for anything that floods, such as the sign-up burst.
5. Clean up afterwards: the 35 burst accounts were deleted and verified gone, with no orphaned rows.

Production SQL is read-only except for that documented cleanup.

### 6. "A test returns HTTP 200 for an update on another tenant's row. Is that a failure?"

Not by itself. With Supabase, row-level security filters the target out, so PostgREST returns 200 with zero rows changed. My probes count the returned rows and check the data before and after, instead of trusting status codes. Equally, a 400 can mean my test was wrong: two of my early cases returned `PGRST204` (unknown column). I discarded those and reran them with the right columns rather than reporting them.

### 7. "Tell me about a time you got something wrong."

During triage I logged an "intermittent" kid sign-out: I believed one sign-out in eleven landed on `/login?kid=1` instead of the club page. Later, while reviewing the output of my own bug-report bot against the same run, the line numbers didn't fit my story. Re-reading the raw Playwright JSON showed the sign-out step had passed every time. The failures were the next assertion: a kid page opened without a valid session redirects to `/login?kid=1`, consistently and by design. So there was no flakiness at all. I withdrew the observation, wrote a correction in the execution log, and fixed every document that repeated it. Lesson: read the failing line and the error, not just the test title, before calling something flaky.

### 8. "What's the difference between your tests and the developer's tests here?"

The product repo has its own pgTAP and Playwright suites, and I maintained them, but they run on local staging with stand-ins for payments and AI. What this programme added runs against production with real tokens:

- tenant isolation at the API and function level
- billing escalation attempts
- the role matrix
- account enumeration and sign-up abuse

All four security findings came from that work; the existing suites, which were green, did not catch any of them.

### 9. "How do you test payments without spending money?"

In three layers:

1. **Staging:** a fake Flutterwave server drives the full checkout and webhook flows. That covers the success path, idempotent repeat delivery, a forged hash and a mismatched amount (E2E Run 006).
2. **Production negative tests:** a forged or missing webhook signature must return 401, and it does (Run 007).
3. **Abuse attempts on production:** an Org Admin trying to extend their own paid period or insert a fake payment through the API. Both are refused by column-level grants (Run 010).

### 10. "If you had another week on this product, what would you do?"

1. Test storage bucket access by direct URL on staging, since production has no uploads yet.
2. Get the CI pipeline running on GitHub, so both suites and the ZAP baseline run on every push. 21 stale tests is exactly what happens without that.
3. Turn the probes into a Playwright API project, so they run in the same report as everything else.
