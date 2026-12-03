import { analyseDecisionTable, type DecisionResult } from "./decision.ts";
import { boundaryValues, equivalenceClasses, type TestCase } from "./fields.ts";
import { fullCombinations, generatePairwise, pairwiseCases, type Row } from "./pairwise.ts";
import { roleCases } from "./roles.ts";
import type { FeatureSpec, PairwiseSpec, RoleMatrix } from "./spec.ts";

export interface Generated {
  spec: FeatureSpec;
  cases: TestCase[];
  decisions: DecisionResult[];
  pairwise: { spec: PairwiseSpec; rows: Row[]; full: number }[];
  roles: RoleMatrix[];
}

export const TECHNIQUES: TestCase["technique"][] = ["EP", "BVA", "DT", "PW", "ROLE"];

export function generate(spec: FeatureSpec): Generated {
  const cases: TestCase[] = [];
  for (const f of spec.fields ?? []) cases.push(...equivalenceClasses(f));
  for (const f of spec.fields ?? []) cases.push(...boundaryValues(f));
  const decisions = (spec.decisionTables ?? []).map(analyseDecisionTable);
  for (const d of decisions) cases.push(...d.cases);
  const pairwise = (spec.pairwise ?? []).map((p) => ({ spec: p, rows: generatePairwise(p), full: fullCombinations(p) }));
  for (const p of pairwise) cases.push(...pairwiseCases(p.spec, p.rows));
  for (const r of spec.roles ?? []) cases.push(...roleCases(r));

  // Stable IDs: prefix, technique, number within technique, in generation order.
  const counters = new Map<string, number>();
  const ordered = TECHNIQUES.flatMap((t) => cases.filter((c) => c.technique === t));
  for (const c of ordered) {
    const n = (counters.get(c.technique) ?? 0) + 1;
    counters.set(c.technique, n);
    c.id = `${spec.idPrefix}-${c.technique}-${String(n).padStart(3, "0")}`;
  }
  return { spec, cases: ordered, decisions, pairwise, roles: spec.roles ?? [] };
}
