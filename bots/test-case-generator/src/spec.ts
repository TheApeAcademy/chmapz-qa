import { parse as parseYaml } from "yaml";

export type FieldType = "string" | "email" | "integer" | "number" | "enum" | "boolean";

export interface EquivalenceClass {
  name: string;
  value: string;
  valid: boolean | null; // null = expected behaviour not known: becomes a question
  expected?: string;
}

export interface FieldSpec {
  name: string;
  label?: string;
  type: FieldType;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  /** Regex the value must match (after trim/lowercase). */
  pattern?: string;
  /** Characters used to build valid values of a given length. */
  fillChars?: string;
  /** A character outside the allowed set, for the "invalid character" class. */
  invalidChar?: string;
  trim?: boolean;
  lowercase?: boolean;
  /** Add checks for characters outside the Basic Multilingual Plane (emoji count as 2 UTF-16 units). */
  unicode?: boolean;
  /** What a length limit counts. Unset: a value whose two lengths fall on different sides of a limit becomes a question. */
  lengthUnit?: "utf16" | "codepoints";
  values?: string[];
  validExample?: string;
  /** Only use the listed classes, no generated ones. */
  classesOnly?: boolean;
  classes?: EquivalenceClass[];
  messages?: Partial<Record<"required" | "tooShort" | "tooLong" | "pattern" | "format" | "belowMin" | "aboveMax" | "notInteger" | "invalid", string>>;
  priority?: Priority;
}

export interface Condition {
  name: string;
  values?: string[]; // default ["Y", "N"]
}

export interface DecisionRule {
  id?: string;
  when: Record<string, string>;
  then?: string;
  impossible?: boolean;
  note?: string;
}

export interface DecisionTable {
  name: string;
  source?: string;
  conditions: Condition[];
  rules: DecisionRule[];
}

export interface PairwiseSpec {
  name: string;
  parameters: Record<string, string[]>;
  /** Pairs of values that cannot occur together, e.g. { browser: webkit, os: windows }. */
  exclude?: Record<string, string>[];
}

export interface RoleMatrix {
  name: string;
  source?: string;
  roles: string[];
  actions: string[];
  /** role -> action -> "allow" | "deny" | "unknown", optionally followed by a note. */
  expect: Record<string, Record<string, string>>;
}

export type Priority = "P1" | "P2" | "P3";

export interface FeatureSpec {
  feature: string;
  idPrefix: string;
  source?: string;
  notes?: string[];
  fields?: FieldSpec[];
  decisionTables?: DecisionTable[];
  pairwise?: PairwiseSpec[];
  roles?: RoleMatrix[];
}

const TYPES: FieldType[] = ["string", "email", "integer", "number", "enum", "boolean"];

export function parseSpec(text: string): FeatureSpec {
  const raw = parseYaml(text) as FeatureSpec; // YAML is a superset of JSON, so this reads both
  return validateSpec(raw);
}

export function validateSpec(s: FeatureSpec): FeatureSpec {
  const errors: string[] = [];
  if (!s || typeof s !== "object") throw new Error("Spec must be an object.");
  if (!s.feature) errors.push("'feature' is required.");
  if (!s.idPrefix || !/^[A-Za-z0-9-]+$/.test(s.idPrefix)) errors.push("'idPrefix' is required (letters, digits, dashes).");
  for (const f of s.fields ?? []) {
    if (!f.name) errors.push("Every field needs a 'name'.");
    if (!TYPES.includes(f.type)) errors.push(`Field ${f.name}: type must be one of ${TYPES.join(", ")}.`);
    if (f.type === "enum" && !f.values?.length) errors.push(`Field ${f.name}: enum needs 'values'.`);
    if (f.minLength !== undefined && f.maxLength !== undefined && f.minLength > f.maxLength) errors.push(`Field ${f.name}: minLength > maxLength.`);
    if (f.min !== undefined && f.max !== undefined && f.min > f.max) errors.push(`Field ${f.name}: min > max.`);
    if (f.pattern) {
      try {
        new RegExp(f.pattern);
      } catch {
        errors.push(`Field ${f.name}: bad pattern.`);
      }
    }
  }
  for (const t of s.decisionTables ?? []) {
    const names = new Set(t.conditions.map((c) => c.name));
    for (const r of t.rules) {
      for (const [k, v] of Object.entries(r.when ?? {})) {
        if (!names.has(k)) errors.push(`Decision table ${t.name}: rule ${r.id ?? "?"} uses unknown condition '${k}'.`);
        const c = t.conditions.find((x) => x.name === k);
        if (c && !(c.values ?? ["Y", "N"]).includes(String(v))) errors.push(`Decision table ${t.name}: rule ${r.id ?? "?"} uses value '${v}' not listed for '${k}'.`);
      }
      if (!r.impossible && !r.then) errors.push(`Decision table ${t.name}: rule ${r.id ?? "?"} needs 'then' (or 'impossible: true').`);
    }
  }
  for (const p of s.pairwise ?? []) {
    const keys = Object.keys(p.parameters ?? {});
    if (keys.length < 2) errors.push(`Pairwise ${p.name}: needs at least 2 parameters.`);
    for (const k of keys) if (!p.parameters[k]?.length) errors.push(`Pairwise ${p.name}: parameter ${k} has no values.`);
  }
  for (const m of s.roles ?? []) {
    for (const r of m.roles) {
      for (const a of m.actions) {
        const v = m.expect?.[r]?.[a];
        if (v !== undefined && !/^(allow|deny|unknown)\b/.test(v)) errors.push(`Role matrix ${m.name}: ${r}/${a} must start with allow, deny or unknown.`);
      }
    }
  }
  if (errors.length) throw new Error(`Invalid spec:\n- ${errors.join("\n- ")}`);
  return s;
}
