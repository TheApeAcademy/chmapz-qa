import { describe, expect, it } from "vitest";
import { analyseDecisionTable, cartesian } from "../src/decision.ts";
import { allPairs, fullCombinations, generatePairwise, type Row } from "../src/pairwise.ts";
import { parseCell, roleCases } from "../src/roles.ts";
import type { DecisionTable, PairwiseSpec } from "../src/spec.ts";

describe("decision tables", () => {
  const table: DecisionTable = {
    name: "Login",
    conditions: [{ name: "User exists" }, { name: "Password right" }, { name: "Locked" }],
    rules: [
      { when: { "User exists": "N", "Password right": "Y" }, impossible: true },
      { id: "R1", when: { "User exists": "Y", "Password right": "Y", Locked: "N" }, then: "Signed in" },
      { id: "R2", when: { "User exists": "Y", "Password right": "N" }, then: "Error" },
      { id: "R3", when: { Locked: "Y", "User exists": "Y" }, then: "Locked message" },
    ],
  };
  const res = analyseDecisionTable(table);

  it("expands every combination", () => {
    expect(res.rows).toHaveLength(8);
    expect(cartesian([{ name: "a", values: ["1", "2"] }, { name: "b", values: ["x", "y", "z"] }])).toHaveLength(6);
  });

  it("marks impossible combinations, gaps and conflicts", () => {
    const status = res.rows.map((r) => r.status);
    expect(status.filter((s) => s === "impossible")).toHaveLength(2);
    // User exists=Y, Password right=N, Locked=Y: R2 (Error) and R3 (Locked message) disagree
    expect(status.filter((s) => s === "conflict")).toHaveLength(1);
    // User exists=N, Password right=N: no rule
    expect(status.filter((s) => s === "gap")).toHaveLength(2);
  });

  it("makes one case per rule plus one question per gap or conflict", () => {
    expect(res.cases.filter((c) => c.valid === true).map((c) => c.title)).toEqual(["Rule R1", "Rule R2", "Rule R3"]);
    expect(res.cases.filter((c) => c.valid === null)).toHaveLength(3);
  });

  it("reports rules no combination can reach", () => {
    const t: DecisionTable = { ...table, rules: [...table.rules, { id: "R9", when: { "User exists": "N", "Password right": "Y" }, then: "never" }] };
    expect(analyseDecisionTable(t).unreachable.map((r) => r.id)).toEqual(["R9"]);
  });

  it("picks the representative combination with fewest extra conditions on", () => {
    const r2 = res.cases.find((c) => c.title === "Rule R2")!;
    expect(r2.input).toBe("User exists=Y, Password right=N, Locked=N");
  });
});

function coveredPairs(rows: Row[]): Set<string> {
  const s = new Set<string>();
  for (const r of rows) {
    const keys = Object.keys(r);
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) s.add(`${keys[i]}=${r[keys[i]]}|${keys[j]}=${r[keys[j]]}`);
  }
  return s;
}

describe("pairwise", () => {
  const spec: PairwiseSpec = {
    name: "env",
    parameters: { browser: ["chromium", "firefox", "webkit"], device: ["phone", "desktop"], email: ["given", "blank"], next: ["none", "/clubs", "//evil"] },
  };

  it("covers every pair of values", () => {
    const rows = generatePairwise(spec);
    const covered = coveredPairs(rows);
    for (const p of allPairs(spec)) expect(covered.has(`${p.a}=${p.va}|${p.b}=${p.vb}`)).toBe(true);
  });

  it("needs far fewer rows than all combinations (9 is the minimum for 3x3)", () => {
    expect(fullCombinations(spec)).toBe(36);
    expect(generatePairwise(spec)).toHaveLength(9);
  });

  it("is deterministic", () => {
    expect(generatePairwise(spec)).toEqual(generatePairwise(spec));
  });

  it("respects exclusions and still covers every allowed pair", () => {
    const ex: PairwiseSpec = { ...spec, exclude: [{ browser: "webkit", device: "phone" }] };
    const rows = generatePairwise(ex);
    expect(rows.some((r) => r.browser === "webkit" && r.device === "phone")).toBe(false);
    const covered = coveredPairs(rows);
    for (const p of allPairs(ex)) expect(covered.has(`${p.a}=${p.va}|${p.b}=${p.vb}`)).toBe(true);
    expect(allPairs(ex).length).toBe(allPairs(spec).length - 1);
  });

  it("handles a larger space (4x4x3x2)", () => {
    const big: PairwiseSpec = { name: "b", parameters: { a: ["1", "2", "3", "4"], b: ["1", "2", "3", "4"], c: ["x", "y", "z"], d: ["p", "q"] } };
    const rows = generatePairwise(big);
    expect(rows.length).toBeGreaterThanOrEqual(16);
    expect(rows.length).toBeLessThan(fullCombinations(big));
    expect(coveredPairs(rows).size).toBe(allPairs(big).length);
  });
});

describe("role matrix", () => {
  it("parses cells with notes", () => {
    expect(parseCell("deny (assumption)")).toEqual({ access: "deny", note: "assumption" });
    expect(parseCell("allow")).toEqual({ access: "allow", note: undefined });
    expect(parseCell(undefined)).toEqual({ access: "unknown" });
  });

  it("makes one case per role and action; denied and unknown are P1", () => {
    const cases = roleCases({
      name: "Rename",
      roles: ["owner", "guest", "editor"],
      actions: ["rename"],
      expect: { owner: { rename: "allow" }, guest: { rename: "deny" } },
    });
    expect(cases.map((c) => [c.valid, c.priority])).toEqual([
      [true, "P2"],
      [false, "P1"],
      [null, "P1"],
    ]);
    expect(cases[1].expected).toMatch(/^Denied/);
  });
});
