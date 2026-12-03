// Burst of sign-ups, 4 at a time. mode=username (no email) or mode=email (email path, control).
const { chromium } = require("playwright");
const [base, n, mode] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
(async () => {
  const b = await chromium.launch(); const out = []; const t0 = Date.now(); let next = 1;
  async function one(i) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const tag = Math.random().toString(36).slice(2, 6);
    const username = `qa_${mode === "email" ? "em" : "bu"}_${i}_${tag}`;
    await p.goto(base + "/signup");
    await p.getByLabel("Your name").fill("QA Burst Probe");
    await p.getByLabel("Username").fill(username);
    if (mode === "email") await p.getByLabel("Email (optional)").fill(`${username}@qa-probe.test`);
    await p.getByLabel("Password").fill("QaBurst-" + tag + "x!9Zq");
    await p.getByRole("button", { name: "Create account" }).click();
    const alert = p.locator('[role="alert"]:not(#__next-route-announcer__), [role="status"]').first();
    await Promise.race([p.waitForURL(/\/onboarding/, { waitUntil: "commit", timeout: 15000 }), alert.waitFor({ timeout: 15000 })]).catch(() => {});
    out.push({ i, at: new Date().toISOString(), username, landed: new URL(p.url()).pathname, message: (await alert.innerText().catch(() => "")).trim() });
    await ctx.close();
  }
  await Promise.all([1, 2, 3, 4].map(async () => { while (next <= n) await one(next++); }));
  await b.close();
  const tally = {}; for (const r of out) { const k = r.landed + " | " + r.message; tally[k] = (tally[k] || 0) + 1; }
  console.log(JSON.stringify({ base, mode, attempts: n, seconds: Math.round((Date.now() - t0) / 1000), tally, results: out.sort((a, b) => a.i - b.i) }, null, 1));
})();
