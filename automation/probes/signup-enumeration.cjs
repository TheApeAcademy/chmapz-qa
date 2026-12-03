const { chromium } = require("playwright");
(async () => {
const base = "https://champzz.vercel.app";
const b = await chromium.launch(); const out = [];
async function attempt(label, email) {
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(base + "/signup");
  await p.getByLabel("Your name").fill("QA Probe");
  await p.getByLabel("Username").fill("qa_enum_" + Math.random().toString(36).slice(2, 8));
  await p.getByLabel("Email (optional)").fill(email);
  await p.getByLabel("Password").fill("QaProbe-" + Math.random().toString(36).slice(2, 10) + "!9");
  await p.getByRole("button", { name: "Create account" }).click();
  const msg = p.locator('[role="alert"]:not(#__next-route-announcer__), [role="status"]').first();
  await msg.waitFor({ timeout: 20000 }).catch(() => {});
  const text = (await msg.innerText().catch(() => "")).trim();
  await p.screenshot({ path: `/tmp/claude-0/probe/enum-${label}.png` });
  out.push({ at: new Date().toISOString(), label, email, url: p.url(), message: text });
  await ctx.close();
}
await attempt("existing", "teacher.grace@example.com");
await attempt("new", "qa.champzz.enum.check@example.com");
await b.close(); console.log(JSON.stringify(out, null, 1));
})();
