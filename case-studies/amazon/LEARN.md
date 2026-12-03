# LEARN: Testing a product like Amazon (10 interview questions)

Answers are based on the design in this case study. Execution results are pending, so no answer claims a result.

**1. How do you test checkout on a live store without buying anything?**
Test up to the review page: check items, quantities, address, delivery option, delivery cost, VAT note and total add up, then leave with the back button. Never tap Buy Now, which can place an order in one step. After each checkout case, confirm Your Orders has nothing new (AMZ-TC-014 to 016).

**2. Which risks did you prioritise and why?**
Money and trust first: price consistency from results to cart (AMZ-TC-010), checkout totals (014), card data masking (026), returns clarity (021). Then search and filters, because they drive conversion. Cosmetic issues are P3. The mapping is in `00-market-analysis.md`.

**3. A filter shows one result above the price range. Is that a bug?**
Not yet. First check if it is a sponsored item, another variant, or a price that changed after loading. If a non-sponsored item in the same variant is outside the range, it is a defect: record URL, time, filter values and a screenshot, and retest.

**4. How do you test search relevance manually?**
Define a measurable expectation before searching: for example, at least 8 of the first 10 non-sponsored results match the intent. Then try misspellings, synonyms, English vs Spanish terms, and edge inputs like empty and 300-character queries (AMZ-TC-001 to 004).

**5. What is boundary value analysis here?**
Price filters (values just inside and outside the range), quantity changes (1, 3, back to 1), and invalid inputs such as a postcode "ABCDE" (AMZ-TC-024). The point is to test at the edges, where rules are usually written wrongly.

**6. How do you test privacy on an e-commerce account?**
Check that sensitive data is masked (cards show last 4 only), that private wish lists are not visible logged out, and that choices like browsing history and cookie preferences persist after restart (AMZ-TC-019, 026, 035, 036).

**7. Why is accessibility a business risk for Amazon in Spain?**
The European Accessibility Act applies to e-commerce services from June 2025, and screen-reader users must be able to search, choose variants and reach checkout. Cases AMZ-TC-029 to 032 and charter AMZ-EX4 cover it.

**8. How do you keep personal data out of your evidence?**
Blur addresses, emails, phone numbers, card digits and order numbers before committing screenshots. The naming and privacy rules are in `04-execution-template.md`.

**9. How would you automate parts of this if you owned the product?**
API tests for search, cart and pricing services; a few UI end-to-end flows (search > product > cart > checkout review) with test accounts and a sandbox payment provider; visual checks for localisation. On a third-party live site I do not automate: it breaks terms of use and is not my system.

**10. What makes a good bug report for an e-commerce issue?**
Environment (device, app version, language, Prime status), exact product URL or ASIN, steps, expected vs actual with prices and times, reproducibility, impact on the customer, and blurred evidence. Template in `05-findings.md`.
