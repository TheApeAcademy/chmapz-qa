const { chromium } = require("playwright"); const acc = JSON.parse(require("fs").readFileSync("/tmp/claude-0/probe/private/iso-accounts.json"));
(async () => { const b = await chromium.launch(); const out = [];
  for (const who of ["a", "t", "b"]) { const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.goto("https://champzz.vercel.app/login"); await p.getByLabel("Email").fill(acc[who].username); await p.getByLabel("Password").fill(acc[who].password);
    await p.getByRole("button", { name: "Sign in" }).click(); await p.waitForURL(u => !u.pathname.startsWith("/login"), { waitUntil: "commit" });
    for (const k of ["kids", "attendance"]) { const r = await ctx.request.get(`https://champzz.vercel.app/o/qa-isolation-a/export/${k}`, { maxRedirects: 0 });
      out.push({ caller: who === "a" ? "admin A" : who === "t" ? "teacher A" : "admin B", export: k, status: r.status(), type: r.headers()["content-type"], first_line: (await r.text()).split("\n")[0].slice(0, 80) }); }
    await ctx.close(); }
  await b.close(); console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1)); })();
