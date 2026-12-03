// Cross-club RPC probe: QA Org Admin A calls security-definer functions with IDs that belong to other clubs.
// Expected: every call refused (error) or returns nothing about the other club.
const fs = require("fs"); const acc = JSON.parse(fs.readFileSync(process.argv[2])); const { url, key, domain } = acc._cfg;
const T = JSON.parse(process.argv[3]);
async function token(k) { const r = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ email: `u-${acc[k].username}@${domain}`, password: acc[k].password }) }); return (await r.json()).access_token; }
const calls = [
  // read-type, target: demo club grace-kids-lekki
  ["club_insights", { p_org: T.grace_org }], ["staff_concerns", { p_org: T.grace_org }], ["team_members", { p_org: T.grace_org }],
  ["teacher_requests_for", { p_org: T.grace_org }], ["kid_report", { p_kid: T.grace_kid, p_week: "2026-11-30" }],
  ["hall_of_champs", { p_class: T.grace_class, p_period: "week" }], ["training_state", { p_run: T.training_run }],
  // write-type on another club's kid / records (grace): must be refused
  ["give_star", { p_kid: T.grace_kid, p_note: "qa isolation probe" }], ["check_in_kid", { p_kid: T.grace_kid }],
  ["issue_certificate", { p_kid: T.grace_kid, p_title: "QA probe", p_reason: "qa isolation probe" }],
  ["award_collectible", { p_kid: T.grace_kid, p_code: "star", p_note: "qa probe" }], ["set_ai_consent", { p_kid: T.grace_kid, p_allow: true }],
  ["approve_kid", { p_kid: T.grace_kid }], ["confirm_kid", { p_kid: T.grace_kid }],
  ["send_message", { p_body: "qa isolation probe", p_kid: T.grace_kid }],
  ["check_out_override", { p_attendance: T.grace_attendance, p_reason: "qa probe" }], ["check_out_kid", { p_attendance: T.grace_attendance, p_code: "0000" }],
  ["grade_submission", { p_submission: T.grace_submission, p_grade: 1, p_feedback: "qa probe" }],
  ["submit_assignment", { p_assignment: T.grace_assignment, p_body: "qa probe" }],
  // destructive, target: own QA club B only
  ["regenerate_join_code", { p_org: T.b_org }], ["create_team_invite", { p_org: T.b_org, p_role: "teacher", p_email: null }],
  ["change_member_role", { p_membership: T.b_membership, p_role: "teacher" }], ["remove_member", { p_membership: T.b_membership }],
  ["suspend_organization", { p_org: T.b_org, p_reason: "qa probe" }], ["unsuspend_organization", { p_org: T.b_org }],
  ["mark_as_paid", { p_org: T.b_org, p_plan: T.starter_plan, p_interval: "monthly", p_period_end: "2030-01-01T00:00:00Z", p_method: "bank_transfer", p_amount_minor: 1, p_currency: "NGN", p_note: "qa probe" }],
  ["save_quiz_match", { p_org: T.b_org, p_pack: null, p_teams: [], p_questions: 1, p_client_id: "00000000-0000-4000-8000-000000000001", p_played_at: "2026-12-03T19:00:00Z" }],
];
(async () => {
  const A = await token("a"); const out = [];
  for (const [fn, args] of calls) {
    const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: key, authorization: `Bearer ${A}`, "content-type": "application/json" }, body: JSON.stringify(args) });
    const text = await r.text(); let j = null; try { j = JSON.parse(text) } catch {}
    const isErr = !r.ok;
    const empty = !isErr && (j === null || (Array.isArray(j) && j.length === 0) || (typeof j === "object" && !Array.isArray(j) && Object.keys(j).length === 0));
    out.push({ fn, status: r.status, refused: isErr, empty_result: empty, error: isErr ? (j?.message ?? text).slice(0, 80) : null, result_preview: isErr || empty ? null : JSON.stringify(j).slice(0, 160) });
  }
  console.log(JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
})();
