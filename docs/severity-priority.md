# Severity and priority

Severity describes the impact of a defect. Priority describes how soon it must be fixed. They are set separately: a typo on the pricing page can be Low severity and P1 priority before a launch.

## Severity

| Level | Definition | Examples |
|---|---|---|
| Critical | Data of one tenant or user exposed to another, authentication bypassed, money lost, or a core journey impossible for every user, with no workaround | A teacher in club A reads club B's kids; anyone can call a paid API without signing in |
| High | A core feature broken or a security control weakened for some users, or a workaround exists but is unreasonable | Rate limit missing on a login; checkout fails on one browser |
| Medium | A non-core feature broken, or a core feature misbehaves with a reasonable workaround | Wrong count on a dashboard; error message unclear |
| Low | Cosmetic, wording, or minor inconsistency with no functional impact | Misaligned button; typo |

## Priority

| Level | Definition |
|---|---|
| P1 | Fix before release or immediately in production |
| P2 | Fix in the current sprint |
| P3 | Fix when convenient; track in the backlog |

## Defect types

| Type | Meaning |
|---|---|
| Product | The application behaves differently from its requirement |
| Test | The test is wrong (out of date, brittle, or asserts the wrong thing); the product is correct |
| Environment | Caused by configuration, data or infrastructure, not code |
