# Selenium Java + Cucumber + JUnit 5

These are headless Chrome UI tests that use the Page Object Model and Cucumber (BDD) on the JUnit 5 Platform.

## What it covers

| Feature | Target | Scenarios |
|---|---|---|
| `champzz/login.feature` | Live https://champzz.vercel.app/login | Unknown account, wrong password (generic message "That username/email and password do not match."), 3 empty-field cases (native `required` validation), QA account sign-in |
| `zebraish/collaborate-form.feature` | Live https://zebraish.com/collaborate | Required and optional fields, empty form, email and URL format, terms checkbox, complete form. **Client-side validation only, and the form is never submitted.** The page object has no submit method. Validity comes from the browser's `checkValidity()` and `validity` flags |
| `saucedemo/checkout.feature` | https://www.saucedemo.com (practice site) | End-to-end purchase with total checks, plus 3 customer-information validation cases |

Zebraish has no `/contact` page (it returned 404 on 2026-12-03). `/collaborate` is the only public form that takes free text and reaches the business inbox, so it was used as the contact form.

## Structure

```
src/test/java/dev/qaportfolio/
  config/Config.java          settings: system property > env var > .env file
  driver/DriverFactory.java   headless Chrome; optional CHROME_BINARY / CHROMEDRIVER_PATH, else Selenium Manager
  context/TestContext.java    one WebDriver per scenario, shared by step classes (PicoContainer DI)
  pages/                      page objects (BasePage with explicit waits; champzz/, zebraish/, saucedemo/)
  steps/                      step definitions + Hooks (screenshot on failure, quit browser)
  RunCucumberTest.java        JUnit Platform @Suite running the cucumber engine
src/test/resources/
  features/                   Gherkin, tagged @smoke @regression @champzz @zebraish @saucedemo
  junit-platform.properties   report plugins: html, json, junit
```

Design choices:
- Only explicit waits (`WebDriverWait`). The implicit wait is 0.
- Page objects return state and do not assert. Assertions (AssertJ) live in the steps.
- Each scenario gets a fresh browser.

## How to run

```bash
cp .env.example .env          # fill in CHAMPZZ_QA_PASS; optionally local browser/driver paths
mvn test                                        # everything
mvn test -Dcucumber.filter.tags="@smoke"        # by tag
mvn test -Dcucumber.filter.tags="@saucedemo and not @wip"
```

Reports are written to `reports/cucumber.html`, `reports/cucumber.json` and `reports/cucumber-junit.xml`. The HTML and JSON files are git-ignored. `target/` is git-ignored too.

The QA sign-in scenario skips itself if `CHAMPZZ_QA_USER` or `CHAMPZZ_QA_PASS` is missing.

### Browser and driver on this machine

Selenium Manager cannot download browsers or drivers in this sandbox. Two local files are used instead:

- **Chromium:** `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (reports "Google Chrome for Testing 158.0.8127.36").
- **chromedriver:** the global npm chromedriver is version 147, so it does not match. Version 158.0.8127.36 was downloaded from the Chrome for Testing bucket on storage.googleapis.com (that host is reachable here) to `/root/.cache/selenium-qa/chromedriver-158`.

Both paths are set in the git-ignored `.env` as `CHROME_BINARY` and `CHROMEDRIVER_PATH`. In CI, leave them unset and Selenium Manager resolves a matching pair.

## Test account

| Username | Purpose | Created |
|---|---|---|
| `qa_selenium_20261203` | Champzz positive sign-in and the wrong-password check. No club was created | 2026-12-03 18:46 UTC, via the live `/signup` username form (landed on `/onboarding`) |

The password is kept only in the git-ignored `.env`.

## Latest result

The latest run was `mvn -B test`, finishing at 2026-12-03 22:29:23 UTC: **18 scenarios, 18 passed, 0 failed, 0 skipped** (91 steps). Maven reported `Tests run: 18, Failures: 0, Errors: 0, Skipped: 0`. The full summary and run history are in [reports/2026-12-03-mvn-test-summary.txt](reports/2026-12-03-mvn-test-summary.txt), and the JUnit XML is in [reports/cucumber-junit.xml](reports/cucumber-junit.xml).

One earlier run (22:26 UTC) had 1 failure in the SauceDemo happy path: the Remove button did not appear after Add to cart. The cause was not confirmed. Chrome's password-manager prompts were disabled afterwards. Since then, the full suite has passed twice and the `@saucedemo` scenarios have passed in 2 more runs.
