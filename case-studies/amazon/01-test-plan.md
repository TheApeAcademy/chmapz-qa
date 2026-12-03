# Test Plan: Amazon (amazon.es) case study

Format: IEEE 829 sections, kept practical. Plan ID: AMZ-TP-01. Version 1 (2026-12-03).

## 1. Introduction and objective
Show structured manual QA on a large e-commerce product: business context, risk-based test design, safe execution on a real account, exploratory testing and reporting. Learning and portfolio project.

## 2. Test items
| Item | Version |
|------|---------|
| amazon.es website (owner's browser) | Record browser and version per run |
| Amazon Shopping app (owner's phone) | Record app version and OS per run |

## 3. Features to be tested
Search, filters and sorting; product pages (variants, price, reviews); cart; checkout up to the review page; wish lists (incl. privacy); Your Orders; returns centre and policy pages; account settings (login & security view, addresses, payments view); privacy (browsing history, cookies); localisation (Spanish/English, formats); accessibility (TalkBack/VoiceOver, font scaling, keyboard); offline and network loss; session.

## 4. Features not to be tested
- Placing orders, payments, refunds, cancellations, gift card redemption.
- "Buy Now" / 1-Click.
- Submitting returns or reviews that are not genuine.
- Seller Central, AWS, Prime Video, Music, Kindle, Alexa.
- Any automation, scraping, security testing or load. No extra accounts.

## 5. Approach
| Level | How | Where |
|-------|-----|-------|
| Business context | Risks from the market analysis set priority | `00-market-analysis.md` |
| Manual scripted | 39 cases, safety rules at the top | `02-test-cases.md`, `execution.csv` |
| Exploratory | 4 time-boxed charters | `03-exploratory-charter.md` |
| Techniques | Equivalence classes and boundaries (price filters, quantities), state transitions (cart, list privacy), error guessing (network loss, invalid postcode), consistency checks (price across pages) | per case |

## 6. Item pass/fail criteria
Pass when actual equals expected on the stated platform. Behaviour that follows Amazon's published policy (e.g. a non-returnable item) is a Pass if clearly explained. Invalid when the precondition cannot be met (e.g. no past orders). Blocked when the site is unavailable or a feature is not offered on amazon.es.

## 7. Entry and exit criteria
| Entry | Exit |
|-------|------|
| Cases reviewed; 1-Click/Buy Now not used; device and browser versions recorded; evidence folder ready | All P1 executed; P2 executed or reason recorded; every Fail written up in `05-findings.md`; Your Orders confirmed to have no test orders; summary written |

## 8. Suspension and resumption
Stop at once if an order, return or charge is created by mistake: cancel it through the normal customer flow, record what happened, and resume only after the account is clean. Also suspend on account security prompts or forced app updates (record the new version).

## 9. Deliverables
Market analysis, this plan, test cases, `execution.csv`, exploratory session sheets, findings, summary report, `LEARN.md`.

## 10. Environment
| Element | Detail |
|---------|--------|
| Devices | Owner's own phone and laptop |
| Account | Owner's own amazon.es account (record Prime yes/no) |
| Browsers | Owner's main browser; a private window for logged-out checks |
| Languages | Español and English on amazon.es |
| Network | Wi-Fi, mobile data, airplane mode |
| Assistive tech | TalkBack or VoiceOver; system font scaling; keyboard only |

## 11. Responsibilities
| Role | Who |
|------|-----|
| Design and documentation | Joshua Bankole |
| Execution and evidence | Joshua Bankole (owner) |

## 12. Schedule
| Block | Time |
|-------|------|
| Search, filters, product pages (AMZ-TC-001 to 010) | 45 min |
| Cart, checkout, lists, orders, returns (011 to 022) | 60 min |
| Account, localisation, accessibility, network, privacy (023 to 039) | 75 min |
| Charters | 4 x 30-45 min |
| Summary | 30 min |

## 13. Risks and contingencies
| Risk | Mitigation |
|------|-----------|
| Accidental purchase | Hard rules; never tap Buy Now; check Your Orders after each checkout case |
| Personal data in screenshots | Blur address, email, card digits, order numbers before committing |
| Results vary by seller, region, A/B test | Record product URL/ASIN, time and account state; retest before calling it a defect |
| Prices change during a session | Note time; treat changes with an on-screen reason as expected |
| Precondition missing (no past order) | Mark Invalid; do not buy to create one |

## 14. Approvals
Owner sign-off: ______________________ Date: __________

## 15. Decisions
- No real purchases at all, so order-placement correctness is a residual risk documented in the summary.
- Sponsored items are excluded from sort and relevance checks but must be labelled.
