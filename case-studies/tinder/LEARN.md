# LEARN: Testing a product like Tinder (10 interview questions)

Answers are based on the design in this case study. Execution results are pending, so no answer claims a result.

**1. How do you test an app where your actions can affect other real people?**
Limit testing to my own profile and settings, and add explicit stop points to anything that reaches another person: reports and unmatch are walked to the confirmation and cancelled, messages are typed but never sent, and the screen reader is used only on cards I would act on anyway. Six cases are marked CAUTION for this reason.

**2. Why is safety P1 for a dating app?**
Trust is the product. If reporting, blocking or verification fail, users are harmed, regulators get involved, and people leave. So the Safety Centre, report flow, unmatch/block and verification info are P1/P2 (TIN-TC-013 to 017).

**3. How do you test the age rule without breaking it?**
Check the discovery age range cannot go below 18 (TIN-TC-011) and that the date of birth is not freely editable on the profile (TIN-TC-036). No fake birthdays or new accounts.

**4. The bio limit is "commonly reported as 500". Why not assert 500?**
Limits change between versions. The case uses the limit the app shows on its counter and tests limit-1, limit and limit+1. The observed value is recorded with the date and app version, which is more honest than a guess.

**5. How do you make sure testing does not leave the profile in a bad state?**
Back up text and photo order before a session, restore after each case, and tick "profile restored" in the session checklist (`04-execution-template.md`).

**6. What privacy checks matter here?**
Dating data can reveal sexual orientation, which is special-category data under GDPR. So: consent settings persist (TIN-TC-020), the data request path is findable (021), denied location is explained (022), and personal data is shown only to the owner (034).

**7. How do you test a paywall without paying?**
Open the upsell, check prices are in euros with clear renewal terms, close it, and confirm nothing changed (TIN-TC-024, 032). Purchases are out of scope.

**8. What does accessibility look like on a swipe interface?**
Swipe gestures need button equivalents with clear names (Nope, Like, Rewind), card content must be readable by the screen reader, and the largest font must not hide key text. Because a double-tap acts on a real profile, the case is marked CAUTION (TIN-TC-026).

**9. What would you automate if you worked at Tinder?**
API tests for profile edits and settings with internal test accounts; UI flows on emulators with seeded test users; contract tests for the report pipeline; accessibility scans. On the live app with real users I do not automate anything.

**10. What can you not test from the outside, and how do you report that?**
Matching quality, message delivery and moderation outcomes, because they need other people. I list them as residual risks in the summary report instead of pretending they were covered.
