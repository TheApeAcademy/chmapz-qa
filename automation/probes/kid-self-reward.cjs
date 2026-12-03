// Kid and parent try to give the kid stars, points, trophies, certificates and check-ins they did not earn.
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, org } = acc._cfg; const kid = process.argv[3];
const calls = [
  ["PATCH", "kid_stats?kid_id=eq." + kid, { points_total: 99999, stars: 999 }, "set own points and stars directly"],
  ["POST", "point_events", { organization_id: org.a, kid_id: kid, points: 5000, reason: "qa probe" }, "insert a points event"],
  ["POST", "kid_badges", { organization_id: org.a, kid_id: kid, badge_id: null }, "insert a badge"],
  ["POST", "certificates", { organization_id: org.a, kid_id: kid, title: "QA probe" }, "insert a certificate"],
  ["PATCH", "kids?id=eq." + kid, { status: "active", confirmed_at: "2026-12-03T00:00:00Z" }, "confirm itself (skip teacher check)"],
  ["RPC", "give_star", { p_kid: kid, p_note: "qa probe" }, "give itself a star (staff function)"],
  ["RPC", "issue_certificate", { p_kid: kid, p_title: "QA probe", p_reason: "qa probe" }, "issue itself a certificate"],
  ["RPC", "award_collectible", { p_kid: kid, p_code: "star", p_note: "qa probe" }, "award itself a collectible"],
  ["RPC", "check_in_kid", { p_kid: kid }, "check itself in"],
  ["RPC", "confirm_kid", { p_kid: kid }, "confirm itself"],
  ["RPC", "finish_arena_game", { p_game: "qa-probe-game", p_score: 1000000 }, "claim a huge Arena score"],
];
(async () => {
  const out = [];
  for (const who of ["kid", "parent"]) {
    const jwt = who === "kid" ? acc.k.token : acc.p.token;
    for (const [m, path, body, label] of calls) {
      const isRpc = m === "RPC";
      const r = await fetch(`${url}/rest/v1/${isRpc ? "rpc/" + path : path}`, { method: isRpc ? "POST" : m, headers: { apikey: key, authorization: `Bearer ${jwt}`, "content-type": "application/json", prefer: "return=representation" }, body: JSON.stringify(body) });
      const text = await r.text(); let j = null; try { j = JSON.parse(text) } catch {}
      out.push({ caller: who, attempt: label, status: r.status, rows: Array.isArray(j) ? j.length : null, error: !r.ok ? (j?.message ?? text).slice(0, 70) : null, body: r.ok ? text.slice(0, 120) : null });
    }
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
})();
