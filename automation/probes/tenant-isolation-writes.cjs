// Cross-club write attempts: QA admin A (and anonymous) try to change club B. Every attempt should be refused or affect 0 rows.
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, domain, org } = acc._cfg;
async function token(k) { const r = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ email: `u-${acc[k].username}@${domain}`, password: acc[k].password }) }); return (await r.json()).access_token; }
(async () => {
  const A = await token("a"); const B = org.b; const out = [];
  const cases = [
    ["A inserts a post into club B", "POST", `club_posts`, { organization_id: B, body: "qa isolation write probe" }],
    ["A inserts a join code for club B", "POST", `join_codes`, { organization_id: B, code: "QAPROBE1" }],
    ["A makes itself admin of club B", "POST", `memberships`, { organization_id: B, user_id: JSON.parse(Buffer.from(A.split(".")[1], "base64url")).sub, role: "org_admin" }],
    ["A renames club B", "PATCH", `organizations?id=eq.${B}`, { name: "Renamed by club A" }],
    ["A changes club B branding", "PATCH", `org_branding?organization_id=eq.${B}`, { listed: true }],
    ["A activates club B subscription", "PATCH", `subscriptions?organization_id=eq.${B}`, { status: "active" }],
    ["A deletes club B memberships", "DELETE", `memberships?organization_id=eq.${B}`, null],
    ["A deletes club B", "DELETE", `organizations?id=eq.${B}`, null],
    ["A marks own club paid (payments insert)", "POST", `payments`, { organization_id: org.a, amount: 1, status: "succeeded" }],
  ];
  for (const who of ["anon", "A"]) for (const [name, method, path, body] of cases) {
    const r = await fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key, "content-type": "application/json", prefer: "return=representation", ...(who === "A" ? { authorization: `Bearer ${A}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const text = await r.text(); let n = null; try { const j = JSON.parse(text); n = Array.isArray(j) ? j.length : null; } catch {}
    out.push({ caller: who, case: name.replace(/^A /, who === "anon" ? "Anonymous " : "A "), method, status: r.status, rows_affected: n, code: (() => { try { return JSON.parse(text).code ?? null } catch { return null } })() });
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
})();
