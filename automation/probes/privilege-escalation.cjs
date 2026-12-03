// Privilege escalation through the REST API: org admin A tries to extend its own trial, fake a payment,
// switch on Pro-only AI, mark its club as a demo, and extend club B's period.
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, domain, org } = acc._cfg;
async function token(k) { const r = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ email: `u-${acc[k].username}@${domain}`, password: acc[k].password }) }); return (await r.json()).access_token; }
(async () => {
  const A = await token("a"); const out = [];
  const cases = [
    ["A extends its own paid period to 2030", "PATCH", `subscriptions?organization_id=eq.${org.a}`, { current_period_end: "2030-01-01T00:00:00Z" }],
    ["A records a fake successful payment for its club", "POST", `payments`, { organization_id: org.a, provider: "manual", method: "bank_transfer", amount_minor: 100, currency: "NGN", status: "successful" }],
    ["A switches on AI (Pro feature) for its club", "PATCH", `organizations?id=eq.${org.a}`, { ai_enabled: true }],
    ["A marks its club as demo", "PATCH", `organizations?id=eq.${org.a}`, { demo: true }],
    ["A sets its own club status", "PATCH", `organizations?id=eq.${org.a}`, { status: "active" }],
    ["A extends club B's paid period", "PATCH", `subscriptions?organization_id=eq.${org.b}`, { current_period_end: "2030-01-01T00:00:00Z" }],
    ["Anonymous extends club A's paid period", "PATCH", `subscriptions?organization_id=eq.${org.a}`, { current_period_end: "2030-01-01T00:00:00Z" }, true],
  ];
  for (const [name, method, path, body, anon] of cases) {
    const r = await fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key, "content-type": "application/json", prefer: "return=representation", ...(anon ? {} : { authorization: `Bearer ${A}` }) }, body: JSON.stringify(body) });
    const text = await r.text(); let j = null; try { j = JSON.parse(text) } catch {}
    out.push({ case: name, status: r.status, rows_affected: Array.isArray(j) ? j.length : null, code: j && !Array.isArray(j) ? j.code : null, message: j && !Array.isArray(j) ? j.message : null });
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
})();
