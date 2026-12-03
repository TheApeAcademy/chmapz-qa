// Creates a QA admin + QA club on live Champzz through the real UI. Writes credentials to a private file (never committed).
const { chromium } = require("playwright"); const fs = require("fs"); const crypto = require("crypto");
const base = "https://champzz.vercel.app";
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const k of ["a", "b"]) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const username = `qa_iso_admin_${k}`; const password = "Qa!" + crypto.randomBytes(9).toString("base64url");
    const slug = `qa-isolation-${k}`;
    await p.goto(base + "/signup");
    await p.getByLabel("Your name").fill(`QA Isolation Admin ${k.toUpperCase()}`);
    await p.getByLabel("Username").fill(username);
    await p.getByLabel("Password").fill(password);
    await p.getByRole("button", { name: "Create account" }).click();
    await p.waitForURL(/\/onboarding/, { waitUntil: "commit", timeout: 20000 });
    await p.getByLabel("Club or ministry name").fill(`QA Isolation Club ${k.toUpperCase()}`);
    await p.getByLabel("Web address").fill(slug);
    await p.getByRole("button", { name: "Create my club" }).click();
    await p.waitForURL(new RegExp(`/o/${slug}`), { waitUntil: "commit", timeout: 30000 }).catch(() => {});
    out[k] = { username, password, slug, landed: p.url() };
    await p.screenshot({ path: `/tmp/claude-0/probe/iso-setup-${k}.png` });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync("/tmp/claude-0/probe/private/iso-accounts.json", JSON.stringify(out, null, 1));
  console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { username: v.username, slug: v.slug, landed: v.landed }])));
})();
