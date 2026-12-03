// Role matrix on live Champzz: Org Admin vs Teacher vs anonymous vs other-club admin, across every staff page.
// Expected access comes from the code (requireOrgRole lists in src/app/o/[org]/**/page.tsx and the export route).
const { chromium } = require("playwright"); const fs = require("fs"); const crypto = require("crypto");
const base = "https://champzz.vercel.app"; const accFile = "/tmp/claude-0/probe/private/iso-accounts.json";
const acc = JSON.parse(fs.readFileSync(accFile));
const adminOnly = ["audit", "seasons", "settings", "team", "export/kids", "export/attendance"];
const staff = ["", "arena", "assignments", "buddy", "certificates", "checkin", "events", "hall", "insights", "lessons", "media", "messages", "moderation", "posts", "quests", "quiz", "quiz/bank", "search", "tags", "talk", "verses"];
async function login(ctx, username, password) {
  const p = await ctx.newPage(); await p.goto(base + "/login");
  await p.getByLabel("Email").fill(username); await p.getByLabel("Password").fill(password);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForURL(u => !u.pathname.startsWith("/login"), { waitUntil: "commit", timeout: 20000 }); return p;
}
async function status(p, path) {
  const r = await p.goto(base + path, { waitUntil: "commit" }).catch(() => null);
  return { path, status: r ? r.status() : null, final: new URL(p.url()).pathname };
}
(async () => {
  const b = await chromium.launch(); const out = { at: new Date().toISOString(), setup: {}, matrix: [] };
  // 1. Admin A creates a single-use teacher invite link
  const adminCtx = await b.newContext(); const admin = await login(adminCtx, acc.a.username, acc.a.password);
  await admin.goto(`${base}/o/${acc.a.slug}/team`);
  await admin.getByRole("button", { name: "Create invite link" }).click();
  const link = await admin.getByTestId("action-value").inputValue(); out.setup.invite_created = /\/join\/[0-9a-f]{48}$/.test(link);
  // 2. A new adult signs up and accepts it
  if (!acc.t) acc.t = { username: "qa_iso_teacher_a", password: "Qa!" + crypto.randomBytes(9).toString("base64url") };
  const tCtx = await b.newContext(); const t = await tCtx.newPage();
  await t.goto(base + "/signup");
  await t.getByLabel("Your name").fill("QA Isolation Teacher A"); await t.getByLabel("Username").fill(acc.t.username);
  await t.getByLabel("Password").fill(acc.t.password); await t.getByRole("button", { name: "Create account" }).click();
  await t.waitForURL(/\/onboarding/, { waitUntil: "commit", timeout: 20000 });
  fs.writeFileSync(accFile, JSON.stringify(acc));
  await t.goto(link); out.setup.invite_heading = await t.getByRole("heading", { name: "You have been invited" }).isVisible();
  await t.getByRole("button", { name: "Accept invite" }).click();
  await t.waitForURL(new RegExp(`/o/${acc.a.slug}`), { waitUntil: "commit", timeout: 20000 }).catch(() => {});
  out.setup.after_accept = new URL(t.url()).pathname;
  // 3. Reusing the same invite link must fail
  const t2Ctx = await b.newContext(); const other = await login(t2Ctx, acc.b.username, acc.b.password);
  await other.goto(link); await other.getByRole("button", { name: "Accept invite" }).click().catch(() => {});
  out.setup.reuse_alert = (await other.getByRole("alert").filter({ hasText: /expired|used|cancelled/ }).first().innerText({ timeout: 10000 }).catch(() => "")).trim();
  // 4. Matrix
  const anonCtx = await b.newContext(); const anon = await anonCtx.newPage();
  for (const path of [...staff.map(s => ["staff", s]), ...adminOnly.map(s => ["admin-only", s])]) {
    const url = `/o/${acc.a.slug}${path[1] ? "/" + path[1] : ""}`;
    out.matrix.push({ page: url, kind: path[0], admin: await status(admin, url), teacher: await status(t, url), other_club_admin: await status(other, url), anonymous: await status(anon, url) });
  }
  await b.close(); console.log(JSON.stringify(out, null, 1));
})();
