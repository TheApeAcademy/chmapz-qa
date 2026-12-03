// Tenant-isolation probe: for every public table, read through the Supabase REST API as
// (1) anonymous, (2) QA admin A, (3) QA admin B, and count rows that belong to a club the caller is not in.
const fs = require("fs");
const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, domain, org } = acc._cfg;
const tables = process.argv[3].split(",").map(s => s.split(":"));
async function token(k) {
  const r = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ email: `u-${acc[k].username}@${domain}`, password: acc[k].password }) });
  const j = await r.json(); if (!j.access_token) throw new Error("login failed " + k + " " + r.status); return j.access_token;
}
(async () => {
  const callers = { anon: null, a: await token("a"), b: await token("b") };
  const rows = [];
  for (const [t, hasOrg] of tables) {
    const row = { table: t };
    for (const [who, jwt] of Object.entries(callers)) {
      const r = await fetch(`${url}/rest/v1/${t}?select=*&limit=1000`, { headers: { apikey: key, ...(jwt ? { authorization: `Bearer ${jwt}` } : {}) } });
      if (!r.ok) { row[who] = `HTTP ${r.status}`; continue; }
      const data = await r.json();
      const own = who === "anon" ? null : org[who];
      const foreign = hasOrg === "org" ? data.filter(x => x.organization_id !== own).length : null;
      row[who] = hasOrg === "org" ? `${data.length} rows, ${foreign} other-club` : `${data.length} rows`;
      row[who + "_foreign"] = foreign; row[who + "_foreign_orgs"] = hasOrg === "org" ? [...new Set(data.filter(x => x.organization_id !== own).map(x => x.organization_id))].length : null;
    }
    rows.push(row);
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), rows }, null, 1));
})();
