// Registers a QA parent + QA kid in QA club A on live Champzz through the real Clubhouse flow,
// signs both in through the UI, and stores their session tokens privately (never committed).
const { chromium } = require("playwright"); const fs = require("fs"); const crypto = require("crypto");
const base = "https://champzz.vercel.app"; const accFile = "/tmp/claude-0/probe/private/iso-accounts.json";
const acc = JSON.parse(fs.readFileSync(accFile)); const code = process.argv[2]; const slug = acc.a.slug;
const names = ["Star", "Heart", "Sun", "Moon", "Ball", "Fish", "Tree", "House", "Rocket", "Flower", "Cloud", "Car"];
const pin = [4, 7, 1, 10];
async function tokenFromCookies(ctx) {
  const ck = (await ctx.cookies()).filter(c => /^sb-.*-auth-token(\.\d+)?$/.test(c.name)).sort((a, b) => a.name.localeCompare(b.name));
  let raw = ck.map(c => c.value).join(""); raw = decodeURIComponent(raw);
  if (raw.startsWith("base64-")) raw = Buffer.from(raw.slice(7), "base64").toString();
  return JSON.parse(raw).access_token;
}
(async () => {
  const b = await chromium.launch(); const out = {};
  acc.p = acc.p || { username: "qa_iso_parent_a", password: "Qa!" + crypto.randomBytes(9).toString("base64url") };
  const pc = await b.newContext(); const p = await pc.newPage();
  await p.goto(base + "/signup");
  await p.getByLabel("Your name").fill("QA Isolation Parent A"); await p.getByLabel("Username").fill(acc.p.username);
  await p.getByLabel("Password").fill(acc.p.password); await p.getByRole("button", { name: "Create account" }).click();
  await p.waitForURL(/\/onboarding/, { waitUntil: "commit", timeout: 20000 }); fs.writeFileSync(accFile, JSON.stringify(acc));
  await p.goto(`${base}/c/${slug}`);
  await p.getByLabel("Join code").fill(code); await p.getByLabel("Child's first name").fill("Qakid");
  await p.getByLabel("Surname initial").fill("Q");
  for (const i of pin) await p.getByRole("button", { name: names[i], exact: true }).click();
  await p.getByRole("checkbox", { name: /I am this child/ }).check();
  await p.getByRole("button", { name: "Add my child" }).click();
  const kidUser = (await p.getByTestId("new-username").innerText({ timeout: 20000 })).trim();
  acc.k = { username: kidUser, pin }; fs.writeFileSync(accFile, JSON.stringify(acc));
  await p.screenshot({ path: "/tmp/claude-0/probe/kid-registered.png" });
  out.parent_url_after_add = new URL(p.url()).pathname; out.kid_username = kidUser;
  acc.p.token = await tokenFromCookies(pc);
  const kc = await b.newContext(); const k = await kc.newPage();
  await k.goto(`${base}/k/${slug}`); await k.getByLabel("Your username").fill(kidUser);
  for (const i of pin) await k.getByRole("button", { name: names[i], exact: true }).click();
  await k.getByRole("button", { name: "Let's go" }).click();
  await k.getByTestId("kid-greeting").waitFor({ timeout: 20000 }); out.kid_landed = new URL(k.url()).pathname;
  acc.k.token = await tokenFromCookies(kc);
  fs.writeFileSync(accFile, JSON.stringify(acc)); await b.close();
  out.tokens = { parent: !!acc.p.token, kid: !!acc.k.token }; console.log(JSON.stringify(out));
})();
