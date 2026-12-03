# Market Analysis: Amazon (amazon.es)

Purpose: understand the business so test priorities follow what matters to the company and its customers.
Basis: public, well-known facts only. Sources could not be opened from this environment. Items marked **(check)** must be verified before they are quoted.

## 1. Product
- Online marketplace and retailer. The case study covers the Spanish storefront **amazon.es** (web and mobile app) used by a normal customer.
- Customer-facing areas in scope: search and filters, product pages, cart, checkout (up to the review page), wish lists, orders, returns, account settings, privacy settings.
- Out of scope: Prime Video, Music, Kindle, Alexa, AWS, seller tools.

## 2. Company
| Item | Fact |
|------|------|
| Legal entity | Amazon.com, Inc., Seattle, USA |
| Founded | 1994 by Jeff Bezos |
| Listing | Nasdaq, ticker AMZN |
| Reporting segments | North America, International, AWS (annual report) |
| Spain | amazon.es launched in 2011 **(check)**; logistics network in Spain including the Madrid region **(check details)** |

## 3. Business model
- **First-party retail:** Amazon buys and sells stock itself.
- **Third-party marketplace:** independent sellers list products; Amazon earns fees and optional fulfilment (FBA). A large share of units sold are from third-party sellers **(check current share)**.
- **Subscriptions:** Prime (delivery benefits plus media).
- **Advertising:** sponsored products in search results and product pages, a large and growing revenue line **(check)**.
- **AWS:** cloud services, the main profit contributor in recent years **(check)**. Not in scope.
- What this means for testing: search ranking, sponsored labels, price accuracy and checkout totals directly affect revenue and consumer-law compliance.

## 4. Users and personas
| Persona | Main jobs | What breaks trust |
|---------|-----------|-------------------|
| Madrid commuter shopper (app) | Fast search, Prime delivery dates, reorders | Wrong delivery promise, price changes in checkout |
| Bargain hunter (web) | Filters, sort by price, reviews | Filters that do not filter, sponsored items not labelled |
| Gift buyer | Wish lists, shared lists, gift options | Private list visible, wrong address |
| Returning customer | Returns centre, refund status | Unclear eligibility, hidden deadlines |
| Screen-reader user | Search, product details, checkout | Unlabelled images and buttons, inaccessible variant pickers |
| English speaker living in Spain | English UI on amazon.es | Mixed languages, unclear legal text |

## 5. Competitors in Spain
| Competitor | Angle |
|------------|-------|
| El Corte Inglés | Department store, omnichannel |
| AliExpress, Temu, Shein | Low-price cross-border marketplaces |
| PcComponentes, MediaMarkt | Electronics |
| Carrefour | Grocery and general merchandise |
| Zalando | Fashion |
| Wallapop | Second-hand, peer to peer |
Market shares are not quoted here; check an industry source (e.g. CNMC or a market research report) before stating rankings.

## 6. Market position (qualitative)
- Widely regarded as one of the leading general e-commerce sites in Spain **(check ranking)**.
- Strengths: selection, delivery speed, Prime, trust in returns.
- Pressure: low-price marketplaces, EU regulation (Digital Markets Act, Digital Services Act, consumer law, European Accessibility Act from June 2025).

## 7. Quality risks that matter for this business
| Risk | Why it matters | Covered by |
|------|----------------|------------|
| Price shown differs between search, product, cart and checkout | Consumer law and trust | AMZ-TC-010, 011, 014 |
| Checkout total or delivery option wrong | Direct revenue and complaints | AMZ-TC-014, 015 |
| Accidental order (1-Click / Buy Now) | Customer harm; for this study, also a test-safety rule | Hard rules in `02-test-cases.md` |
| Search and filters return wrong items | Conversion | AMZ-TC-001 to 008 |
| Sponsored results not labelled | Regulation (DSA) and trust | AMZ-TC-001 |
| Returns unclear | EU right of withdrawal, trust | AMZ-TC-021, 022 |
| Personal or payment data exposed | GDPR, fraud | AMZ-TC-023, 026, 019 |
| Privacy choices not saved | GDPR / ePrivacy (cookies) | AMZ-TC-035, 036 |
| Accessibility barriers | European Accessibility Act applies to e-commerce | AMZ-TC-029 to 032 |
| Spanish/English inconsistencies | Local market quality | AMZ-TC-003, 027, 028 |
| Network loss duplicates cart items | Wrong orders | AMZ-TC-034 |

## 8. Decisions
- Figures are omitted or marked (check); the analysis stays qualitative.
- amazon.es chosen over amazon.com because the target job is in Madrid.

## Sources (to check; not opened from this environment)
- Amazon Investor Relations: ir.aboutamazon.com (annual reports, Form 10-K, quarterly results).
- About Amazon Spain: aboutamazon.es.
- amazon.es help pages: returns policy ("Política de devoluciones"), conditions of use and sale, privacy notice, cookie notice.
- European Accessibility Act, Directive (EU) 2019/882 (EUR-Lex).
- Digital Services Act, Regulation (EU) 2022/2065 (EUR-Lex).
- Consumer Rights Directive 2011/83/EU (14-day right of withdrawal) (EUR-Lex).
