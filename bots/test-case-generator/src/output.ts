import type { TestCase } from "./fields.ts";
import { TECHNIQUES, type Generated } from "./generate.ts";
import { roleCells } from "./roles.ts";

const NAMES: Record<TestCase["technique"], string> = {
  EP: "Equivalence partitioning",
  BVA: "Boundary value analysis",
  DT: "Decision table",
  PW: "Pairwise (all-pairs) combinations",
  ROLE: "Role and permission matrix",
};

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

function caseTable(cases: TestCase[]): string[] {
  const out = ["| ID | Area | Case | Input | Expected | Priority |", "|---|---|---|---|---|---|"];
  for (const c of cases) out.push(`| ${c.id} | ${cell(c.area)} | ${cell(c.title)} | ${cell(c.input)} | ${cell(c.expected)} | ${c.priority} |`);
  return out;
}

export function renderMarkdown(g: Generated): string {
  const { spec, cases } = g;
  const md: string[] = [`# Test cases: ${spec.feature}`, ""];
  if (spec.source) md.push(`Source of the rules: ${spec.source}`, "");
  for (const n of spec.notes ?? []) md.push(`- ${n}`);
  if (spec.notes?.length) md.push("");
  const questions = cases.filter((c) => c.valid === null);
  md.push("## Summary", "", "| Technique | Cases |", "|---|---|");
  for (const t of TECHNIQUES) {
    const n = cases.filter((c) => c.technique === t).length;
    if (n) md.push(`| ${NAMES[t]} (${t}) | ${n} |`);
  }
  md.push(`| **Total** | **${cases.length}** |`, "");
  md.push(`Open questions for the product owner: ${questions.length}.`, "");

  for (const t of ["EP", "BVA"] as const) {
    const list = cases.filter((c) => c.technique === t);
    if (list.length) md.push(`## ${NAMES[t]}`, "", ...caseTable(list), "");
  }

  for (const d of g.decisions) {
    md.push(`## ${NAMES.DT}: ${d.table.name}`, "");
    if (d.table.source) md.push(`Source: ${d.table.source}`, "");
    const conds = d.table.conditions.map((c) => c.name);
    md.push(`Full table (${d.rows.length} combinations):`, "");
    md.push(`| # | ${conds.map(cell).join(" | ")} | Status | Rule | Outcome |`, `|---|${conds.map(() => "---").join("|")}|---|---|---|`);
    d.rows.forEach((r, i) => {
      const outcome = r.status === "rule" ? r.rules[0].then! : r.status === "conflict" ? r.rules.map((x) => x.then).join(" / ") : r.status === "gap" ? "not specified" : "cannot happen";
      md.push(`| ${i + 1} | ${conds.map((c) => r.combo[c]).join(" | ")} | ${r.status} | ${r.rules.map((x) => x.id ?? "?").join(", ") || "-"} | ${cell(outcome)} |`);
    });
    md.push("");
    if (d.unreachable.length) md.push(`Unreachable rules (no possible combination reaches them): ${d.unreachable.map((r) => r.id ?? "?").join(", ")}.`, "");
    md.push("Test cases (one per rule, plus each gap or conflict):", "", ...caseTable(d.cases), "");
  }

  for (const p of g.pairwise) {
    const names = Object.keys(p.spec.parameters);
    md.push(`## ${NAMES.PW}: ${p.spec.name}`, "");
    md.push(`Parameters: ${names.map((n) => `${n} (${p.spec.parameters[n].length})`).join(", ")}. All combinations: ${p.full}. Pairwise: **${p.rows.length}** rows cover every allowed pair of values.`, "");
    if (p.spec.exclude?.length) md.push(`Excluded: ${p.spec.exclude.map((e) => JSON.stringify(e)).join("; ")}.`, "");
    const ids = cases.filter((c) => c.technique === "PW" && c.area === p.spec.name).map((c) => c.id);
    md.push(`| ID | ${names.map(cell).join(" | ")} |`, `|---|${names.map(() => "---").join("|")}|`);
    p.rows.forEach((r, i) => md.push(`| ${ids[i]} | ${names.map((n) => cell(r[n])).join(" | ")} |`));
    md.push("");
  }

  for (const m of g.roles) {
    md.push(`## ${NAMES.ROLE}: ${m.name}`, "");
    if (m.source) md.push(`Source: ${m.source}`, "");
    const cells = roleCells(m);
    md.push(`| Role | ${m.actions.map(cell).join(" | ")} |`, `|---|${m.actions.map(() => "---").join("|")}|`);
    for (const r of m.roles) {
      md.push(`| ${cell(r)} | ${m.actions.map((a) => { const c = cells.find((x) => x.role === r && x.action === a)!; return c.access + (c.note ? ` (${cell(c.note)})` : ""); }).join(" | ")} |`);
    }
    md.push("", ...caseTable(cases.filter((c) => c.technique === "ROLE" && c.area === m.name)), "");
  }

  if (questions.length) {
    md.push("## Questions for the product owner", "");
    for (const q of questions) md.push(`- ${q.id} (${cell(q.area)}): ${cell(q.title)}, input ${cell(q.input)}. ${cell(q.expected.replace(/^QUESTION:\s*/, ""))}`);
    md.push("");
  }
  return md.join("\n");
}

function csvField(s: string): string {
  return /[",\n\r]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function renderCsv(g: Generated): string {
  const header = ["id", "technique", "area", "title", "input", "value", "expected", "valid", "priority"];
  const lines = [header.join(",")];
  for (const c of g.cases) {
    lines.push([c.id, c.technique, c.area, c.title, c.input, c.value ?? "", c.expected, c.valid === null ? "question" : String(c.valid), c.priority].map(csvField).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

/**
 * Playwright skeletons: one `test.fixme` per case, so the file runs (as skipped)
 * until someone writes each body. Inputs and expectations are kept as comments.
 */
export function renderPlaywright(g: Generated): string {
  const out: string[] = [
    "// Generated by test-case-generator from the feature spec. Each case is test.fixme until implemented.",
    'import { test } from "@playwright/test";',
    "",
    `test.describe(${JSON.stringify(g.spec.feature)}, () => {`,
  ];
  for (const t of TECHNIQUES) {
    const list = g.cases.filter((c) => c.technique === t);
    if (!list.length) continue;
    out.push(`  test.describe(${JSON.stringify(NAMES[t])}, () => {`);
    for (const c of list) {
      out.push(`    test.fixme(${JSON.stringify(`${c.id} ${c.area}: ${c.title}`)}, async ({ page }) => {`);
      out.push(`      // Input: ${c.input.replace(/\n/g, " ")}`);
      out.push(`      // Expected: ${c.expected.replace(/\n/g, " ")}`);
      out.push("      void page;");
      out.push("    });");
    }
    out.push("  });");
  }
  out.push("});", "");
  return out.join("\n");
}
