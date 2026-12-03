import type { TestCase } from "./fields.ts";
import type { PairwiseSpec } from "./spec.ts";

export type Row = Record<string, string>;

interface Pair {
  a: string;
  va: string;
  b: string;
  vb: string;
}

const key = (p: Pair) => `${p.a}\u0000${p.va}\u0000${p.b}\u0000${p.vb}`;

function isExcluded(spec: PairwiseSpec, partial: Row): boolean {
  return (spec.exclude ?? []).some((ex) => Object.entries(ex).every(([k, v]) => partial[k] === String(v)));
}

/** Every pair of values from two different parameters that is allowed by the exclusions. */
export function allPairs(spec: PairwiseSpec): Pair[] {
  const names = Object.keys(spec.parameters);
  const out: Pair[] = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      for (const va of spec.parameters[names[i]]) {
        for (const vb of spec.parameters[names[j]]) {
          const p = { a: names[i], va: String(va), b: names[j], vb: String(vb) };
          if (!isExcluded(spec, { [p.a]: p.va, [p.b]: p.vb })) out.push(p);
        }
      }
    }
  }
  return out;
}

/**
 * Greedy all-pairs generation (in the style of AETG/IPO, deterministic):
 * start each row from the first pair not yet covered, then give every other
 * parameter the value that covers the most uncovered pairs (ties: first listed).
 * Not guaranteed minimal, but every allowed pair is covered, which the tests check.
 */
export function generatePairwise(spec: PairwiseSpec): Row[] {
  const names = Object.keys(spec.parameters);
  const values = (n: string) => spec.parameters[n].map(String);
  const uncovered = new Map(allPairs(spec).map((p) => [key(p), p]));
  const rows: Row[] = [];
  let guard = 0;
  while (uncovered.size > 0) {
    if (++guard > 10_000) throw new Error("Pairwise generation did not converge; check the exclusions.");
    const seed = uncovered.values().next().value as Pair;
    const row: Row = { [seed.a]: seed.va, [seed.b]: seed.vb };
    for (const n of names) {
      if (row[n] !== undefined) continue;
      let best: string | undefined;
      let bestGain = -1;
      for (const v of values(n)) {
        const trial = { ...row, [n]: v };
        if (isExcluded(spec, trial)) continue;
        let gain = 0;
        for (const [m, mv] of Object.entries(row)) {
          const p = names.indexOf(m) < names.indexOf(n) ? { a: m, va: mv, b: n, vb: v } : { a: n, va: v, b: m, vb: mv };
          if (uncovered.has(key(p))) gain++;
        }
        if (gain > bestGain) {
          bestGain = gain;
          best = v;
        }
      }
      if (best === undefined) throw new Error(`No allowed value for '${n}' with ${JSON.stringify(row)}; check the exclusions.`);
      row[n] = best;
    }
    const ordered: Row = {};
    for (const n of names) ordered[n] = row[n];
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        uncovered.delete(key({ a: names[i], va: ordered[names[i]], b: names[j], vb: ordered[names[j]] }));
      }
    }
    rows.push(ordered);
  }
  return rows;
}

export function fullCombinations(spec: PairwiseSpec): number {
  return Object.values(spec.parameters).reduce((n, v) => n * v.length, 1);
}

export function pairwiseCases(spec: PairwiseSpec, rows: Row[]): TestCase[] {
  return rows.map((r, i) => ({
    id: "",
    technique: "PW" as const,
    area: spec.name,
    title: `Combination ${i + 1} of ${rows.length}`,
    input: Object.entries(r)
      .map(([k, v]) => `${k}=${v}`)
      .join(", "),
    expected: "Feature works as specified for this combination",
    valid: true,
    priority: "P3" as const,
  }));
}
