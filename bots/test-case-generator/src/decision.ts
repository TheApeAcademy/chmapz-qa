import type { TestCase } from "./fields.ts";
import type { DecisionRule, DecisionTable } from "./spec.ts";

export interface DecisionRow {
  combo: Record<string, string>;
  status: "rule" | "gap" | "conflict" | "impossible";
  rules: DecisionRule[];
}

export interface DecisionResult {
  table: DecisionTable;
  rows: DecisionRow[];
  /** Rules that no possible combination reaches. */
  unreachable: DecisionRule[];
  cases: TestCase[];
}

export function cartesian(conditions: { name: string; values: string[] }[]): Record<string, string>[] {
  let acc: Record<string, string>[] = [{}];
  for (const c of conditions) {
    const next: Record<string, string>[] = [];
    for (const partial of acc) for (const v of c.values) next.push({ ...partial, [c.name]: v });
    acc = next;
  }
  return acc;
}

export function ruleMatches(rule: DecisionRule, combo: Record<string, string>): boolean {
  return Object.entries(rule.when ?? {}).every(([k, v]) => combo[k] === String(v));
}

function describe(combo: Record<string, string>): string {
  return Object.entries(combo)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
}

/**
 * Expands every combination of condition values, then checks it against the
 * rules: exactly one outcome is a test; none is a gap; two different outcomes
 * are a conflict. Gaps and conflicts become questions for the product owner.
 */
export function analyseDecisionTable(table: DecisionTable): DecisionResult {
  const conditions = table.conditions.map((c) => ({ name: c.name, values: (c.values ?? ["Y", "N"]).map(String) }));
  const real = table.rules.filter((r) => !r.impossible);
  const impossible = table.rules.filter((r) => r.impossible);
  const rows: DecisionRow[] = cartesian(conditions).map((combo) => {
    if (impossible.some((r) => ruleMatches(r, combo))) return { combo, status: "impossible", rules: [] };
    const matched = real.filter((r) => ruleMatches(r, combo));
    if (matched.length === 0) return { combo, status: "gap", rules: [] };
    const outcomes = new Set(matched.map((r) => r.then));
    return { combo, status: outcomes.size > 1 ? "conflict" : "rule", rules: matched };
  });
  const reached = new Set(rows.flatMap((r) => r.rules));
  const unreachable = real.filter((r) => !reached.has(r));

  const cases: TestCase[] = [];
  real.forEach((rule, i) => {
    // Representative combination: the last one the rule covers. Values are listed
    // "Y" before "N", so this is the one with the fewest extra conditions switched on.
    const matching = rows.filter((r) => r.status === "rule" && r.rules.includes(rule));
    const row = matching[matching.length - 1];
    if (!row) return;
    const covered = matching.length;
    cases.push({
      id: "",
      technique: "DT",
      area: table.name,
      title: `Rule ${rule.id ?? `R${i + 1}`}${covered > 1 ? ` (covers ${covered} combinations; one tested)` : ""}`,
      input: describe(row.combo),
      expected: rule.then!,
      valid: true,
      priority: "P1",
    });
  });
  for (const row of rows) {
    if (row.status === "gap") {
      cases.push({ id: "", technique: "DT", area: table.name, title: "Gap: no rule covers this combination", input: describe(row.combo), expected: "QUESTION: outcome not specified; ask the product owner", valid: null, priority: "P1" });
    } else if (row.status === "conflict") {
      cases.push({
        id: "",
        technique: "DT",
        area: table.name,
        title: `Conflict between rules ${row.rules.map((r) => r.id ?? "?").join(" and ")}`,
        input: describe(row.combo),
        expected: `QUESTION: rules give different outcomes (${row.rules.map((r) => r.then).join(" / ")})`,
        valid: null,
        priority: "P1",
      });
    }
  }
  return { table, rows, unreachable, cases };
}
