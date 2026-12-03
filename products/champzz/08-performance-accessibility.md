# Champzz: Performance and accessibility

## 1. Accessibility (axe-core, WCAG 2.1 AA)

| Field | Value |
|---|---|
| Date | 2026-12-03, 22:10 UTC (Playwright full run) |
| Tool | axe-core 4.14.1 via `@axe-core/playwright`, Chromium |
| Test | `automation/playwright/tests/ui/champzz/a11y.spec.ts` (tag `@a11y`); fails on any **serious** or **critical** violation |
| Target | Production, 9 public pages |
| Evidence | [`automation/evidence/2026-12-03-champzz-axe.json`](../../automation/evidence/2026-12-03-champzz-axe.json) |

| Page | Rules passed | Serious / critical violations | Result |
|---|---|---|---|
| `/` | 28 | `aria-required-children` (critical, 1 node: a `role="list"` holding an `img`); `color-contrast` (4); `label-content-name-mismatch` (2: visible text differs from the accessible name); `scrollable-region-focusable` (1: a scroll area keyboard users cannot reach) | **Fail** |
| `/clubs` | 26 | `color-contrast` (10) | **Fail** |
| `/safety` | 22 | `color-contrast` (1) | **Fail** |
| `/features` | 24 | none | Pass |
| `/login` | 28 | none | Pass |
| `/signup` | 28 | none | Pass |
| `/pricing` | 23 | none | Pass |
| `/privacy` | 23 | none | Pass |
| `/terms` | 21 | none | Pass |

**Result: 6 of 9 pages pass; 3 fail.** Logged as [CHZ-A11Y-001](05-defects.md) (Medium, P2). Why it matters for this product: parents and church volunteers use Champzz on phones, often outdoors; low contrast hurts exactly them. The sign-in and sign-up pages, which every user must pass through, are clean.

Suggested fixes: change the list wrapper on `/` to a plain container or give each image a `role="listitem"` wrapper; raise text contrast to at least 4.5:1 (the failing elements are listed in the evidence file); make the visible button text part of each accessible name; add `tabindex="0"` to the scrollable region.

## 2. Mobile layout

Covered by the product's E2E suite on a Pixel 7 profile: every public page fits a phone with no horizontal scroll, images load, and the phone header keeps Sign in and Start on screen (`00-public-site.spec.ts`, 8 tests, Run 006: Pass).

## 3. Performance and load

| Check | Status |
|---|---|
| Lighthouse scores | Not run: dropped from scope on 2026-12-03 to save budget |
| k6 light load (10 virtual users) | Not run: dropped from scope on 2026-12-03 |

These are the first items to add if the programme continues (risk R9 in `00-product-analysis.md`).
