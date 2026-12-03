// Same 68-table read probe, as the QA parent and QA kid of club A (tokens from real UI sign-ins).
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, org } = acc._cfg;
const tables = process.argv[3].split(",").map(s => s.split(":"));
(async () => {
  const callers = { parent: acc.p.token, kid: acc.k.token }; const rows = [];
  for (const [t, hasOrg] of tables) {
    const row = { table: t };
    for (const [who, jwt] of Object.entries(callers)) {
      const r = await fetch(`${url}/rest/v1/${t}?select=*&limit=1000`, { headers: { apikey: key, authorization: `Bearer ${jwt}` } });
      if (!r.ok) { row[who] = `HTTP ${r.status}`; continue; }
      const data = await r.json();
      const foreign = hasOrg === "org" ? data.filter(x => x.organization_id !== null && x.organization_id !== org.a).length : null;
      row[who] = data.length; row[who + "_foreign"] = foreign;
    }
    rows.push(row);
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), rows }, null, 1));
})();
