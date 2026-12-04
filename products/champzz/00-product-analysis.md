# Champzz: Product analysis

Sources: the CHAMPZZ repository at commit `34aa838` (routes, migrations, server actions), the live app at https://champzz.vercel.app, and the product's own docs (`docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/PAYMENTS.md`). Date: 2026-12-03.

## 1. What the product is

Champzz is a multi-tenant web platform for kids' organisations: church children's ministries, sports clubs, reading clubs, coding clubs. Each organisation ("club") gets its own space with a public Clubhouse page, a staff workspace, a parent area and a game-like kids' area ("Champ Town"). It is sold as a subscription (Starter, Basic, Pro) with a 14-day free trial.

| Fact | Value | Source |
|---|---|---|
| Stack | Next.js 16 (App Router, server actions), Supabase (Postgres, Auth, Storage, pg_cron), Tailwind | `package.json`, `docs/ARCHITECTURE.md` |
| Size | 98 pages, 7 route handlers, 68 tables, 82 public database functions, 15 migrations | Counted from the repo |
| Tenancy | Every row carries `organization_id`; row-level security on every table | Migrations, pgTAP suite |
| Payments | Flutterwave hosted checkout plus webhook; manual "Mark as paid" by the platform owner for bank transfers | `src/lib/billing`, `docs/PAYMENTS.md` |
| AI | "Champ Buddy" chat for kids (Pro plan, parent consent), Anthropic API | `src/lib/ai/buddy.ts` |
| Hosting | Vercel (app), Supabase eu-west-1 (data) | Vercel and Supabase projects |

## 2. Users and roles

| Role | Signs in with | Lives in | Can do |
|---|---|---|---|
| Visitor | Not signed in | `/`, `/c/<club>`, `/clubs`, `/pricing` | Read marketing pages and public Clubhouse pages, find listed clubs |
| Org Admin (leader) | Username or email + password | `/o/<club>` | Everything in their club: team, settings, billing, audit log, moderation, exports |
| Teacher | Username or email + password | `/o/<club>` | Classes, check-in, lessons, quizzes, posts, messages, stars. No team, settings or audit log |
| Parent | Username or email + password | `/p` | Their own children only: progress, weekly reports, pickup codes, certificates, consent |
| Kid | Username + 4-picture PIN | `/k/<club>` | Champ Town: games, quests, journal, reading, trophies, Champ Buddy, "Ears for You" (talk to a grown-up) |
| Super Admin | Password | `/console` | Platform owner: all clubs, mark as paid, suspend |

## 3. Personas

| Persona | Goal | What would make them leave |
|---|---|---|
| Pastor Funmi, children's ministry leader, Lagos | Run Sunday school for 80 kids with 6 volunteer teachers; know who came and who picked each child up | Losing data; a parent seeing another family's child; a confusing setup |
| Tunde, volunteer teacher | Check kids in fast on a phone, give stars, run a quiz | Slow pages on mobile data; too many taps |
| Mrs Adeyemi, parent | See her child's progress, get the pickup code, approve photos | Her child's journal or photos visible to others |
| Ada, 8 years old | Play, collect trophies, keep a streak | Forgetting a password (solved by the picture PIN), being locked out |
| Banks, platform owner | Activate paying clubs, spot abuse | A payment applied twice or forged |

## 4. Business goals

1. Convert clubs from the 14-day trial to a paid plan (Flutterwave online or bank transfer).
2. Keep kids coming back weekly (streaks, collectibles, seasonal trophies such as Christmas Cup 2026).
3. Earn the trust of parents and church leaders: child safety is the product's reputation.

## 5. Key user journeys

| ID | Journey | Steps |
|---|---|---|
| J1 | Start a club | Sign up (username, optional email) → onboarding → club created active on a 14-day Starter trial → join code issued |
| J2 | Pay for a plan | Choose plan → Flutterwave hosted checkout → redirect back, or webhook only → club active on the paid plan |
| J3 | Bring the team | Org Admin creates a single-use invite link → teacher signs in and accepts → role can be changed or removed |
| J4 | Register a kid | Parent or kid uses the join code on the Clubhouse page → picks 4 pictures → gets a username → kid may need approval |
| J5 | Kid signs in | `/k/<club>` or `/login?kid=1` → username → 4 pictures → Champ Town home. 5 wrong tries lock the account until a teacher resets it |
| J6 | Sunday check-in and pickup | Teacher checks kids in → parent sees a pickup code → teacher enters the code to release the child (wrong codes refused) |
| J7 | Kid shares something | Journal (private), My Stuff picture (checked by a grown-up before parents see it), Ears for You concern (to staff only) |
| J8 | Champ Buddy | Pro plan + parent consent → kid chats; names are stripped before the AI sees the text; distress messages go to staff, not the AI |

## 6. Competitors

| Product | Overlap | Champzz difference |
|---|---|---|
| Planning Center Check-Ins | Church check-in and pickup labels | Champzz adds the kids' own game-like space and parent reports |
| KidCheck | Secure check-in | Champzz is multi-purpose (clubs, not only churches) and priced for African markets (NGN, also GBP/USD/EUR/CAD) |
| ClassDojo | Points, parent communication | Champzz is built for weekend ministries and clubs, with faith mode on or off |
| Google Forms + WhatsApp | What most small ministries use today | The real competitor: free and familiar |

## 7. Top quality risks

Ranked by impact on children and on the business. Each maps to tests in `03-test-cases.md`.

| # | Risk | Why it matters | Main test levels |
|---|---|---|---|
| R1 | One club's staff, parents or kids see another club's data (tenant isolation) | Child data leak across organisations; the worst possible failure | pgTAP (RLS), E2E per role, API with real tokens |
| R2 | A role does more than it should (teacher reaches settings, parent sees other children) | Same, within one club | E2E role matrix, API |
| R3 | Kid account takeover (picture PIN guessed) | 4 pictures from a small grid is a small key space; the lockout is the main control | E2E lockout, API rate checks |
| R4 | Pickup code brute-forced or shown to the wrong adult | Physical safety of a child | E2E, API |
| R5 | Private content leaks (journal, unapproved photos, Ears for You concerns) | Trust of parents and children | pgTAP, E2E, storage access checks |
| R6 | Account enumeration (who is registered) | Helps targeted attacks on parents and staff | Manual and API checks on every auth message |
| R7 | Payments forged, applied twice or with a tampered amount | Revenue and trust | E2E with webhook stand-in, live negative checks |
| R8 | Champ Buddy sends identifying data or mishandles distress | Child safety and data protection | E2E with AI stand-in |
| R9 | Mobile performance and layout on low-end phones | Most users are on phones and mobile data | Lighthouse, viewport tests |
| R10 | Regressions slip through because tests are not run on every change | Shown in practice on 2026-12-03: 21 of the product's own tests had gone stale | CI pipeline |
