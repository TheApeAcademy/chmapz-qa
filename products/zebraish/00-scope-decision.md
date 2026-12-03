# Zebraish: Scope decision (2026-12-03)

Agreed with the product owner:

| Item | Decision | Reason |
|---|---|---|
| Target | zebraish.com as currently deployed (Vercel project `bankys-portfolio`) | Live public site |
| Backend | Not restored. Supabase project `zebraish` stays paused | Free plan allows two active projects; Champzz and DOBERMAN are under test |
| Features that need the database (`/start`, `/track`, `/login`, dashboards, checkout) | Tested for their behaviour with the backend unavailable: error handling, no crash, no data or stack trace leaked | That is the state real visitors see today |
| Admin app | Out of scope for live testing. Code review only | Holds real visitor data; owner-only access |
| Security | Passive only on the live site (headers, TLS, exposed files, client bundle secrets). Code review of auth, roles and the payment webhook | Real users exist |
| Bug fixes | In scope later; the owner is alerted before any change | Owner decision |
