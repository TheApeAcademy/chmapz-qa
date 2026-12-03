// Re-run of the two invalid cases with valid inputs: direct points insert (real columns) and the Arena score cap.
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, org } = acc._cfg; const kid = process.argv[3];
async function call(jwt, path, body, method = "POST") { const r = await fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key, authorization: `Bearer ${jwt}`, "content-type": "application/json", prefer: "return=representation" }, body: JSON.stringify(body) }); const t = await r.text(); return { status: r.status, body: t.slice(0, 120) }; }
(async () => {
  const out = [];
  for (const who of ["kid", "parent"]) out.push({ caller: who, attempt: "insert a 5000-point event", ...(await call(who === "kid" ? acc.k.token : acc.p.token, "point_events", { organization_id: org.a, kid_id: kid, source: "teacher_star", points: 5000, note: "qa probe" })) });
  out.push({ caller: "kid", attempt: "finish scramble with score 1,000,000 (1st)", ...(await call(acc.k.token, "rpc/finish_arena_game", { p_game: "scramble", p_score: 1000000 })) });
  out.push({ caller: "kid", attempt: "finish scramble with score 1,000,000 (2nd, same day)", ...(await call(acc.k.token, "rpc/finish_arena_game", { p_game: "scramble", p_score: 1000000 })) });
  out.push({ caller: "kid", attempt: "finish scramble with score -50", ...(await call(acc.k.token, "rpc/finish_arena_game", { p_game: "scramble", p_score: -50 })) });
  console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
})();
