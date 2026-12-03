// Equivalence partitioning and boundary value analysis for input fields.
// Every expected result comes from one oracle (checkValue) that applies the
// field's rules in the order a typical validator does: transform, required,
// length, pattern/format, range.

import type { FieldSpec, Priority } from "./spec.ts";

export interface TestCase {
  id: string; // filled in by generate()
  technique: "EP" | "BVA" | "DT" | "PW" | "ROLE";
  area: string;
  title: string;
  input: string;
  expected: string;
  /** The raw input value, for field cases (input is the readable form). */
  value?: string;
  /** true = should be accepted, false = rejected, null = not specified (a question for the owner). */
  valid: boolean | null;
  priority: Priority;
}

export type Verdict = { valid: true } | { valid: false; reason: string } | { valid: null; reason: string };

const EMAIL = /^[^\s@]+@[^\s@.][^\s@]*\.[A-Za-z]{2,}$/;
const ASTRAL = /[\u{10000}-\u{10FFFF}]/u;

export function utf16Length(s: string): number {
  return s.length;
}

export function codePointLength(s: string): number {
  return [...s].length;
}

/** Builds a deterministic value of exactly n characters from the field's fill characters. */
export function fill(field: FieldSpec, n: number): string {
  const chars = field.fillChars ?? (field.type === "email" ? "a" : "abcdefghijklmnopqrstuvwxyz");
  let out = "";
  for (let i = 0; i < n; i++) out += chars[i % chars.length];
  return out;
}

/** The oracle: is this raw input accepted by the field's rules? */
export function checkValue(field: FieldSpec, raw: string): Verdict {
  if (field.type === "boolean") return raw === "true" || raw === "false" ? { valid: true } : { valid: false, reason: "invalid" };
  let v = raw;
  if (field.trim) v = v.trim();
  if (field.lowercase) v = v.toLowerCase();
  if (v === "") return field.required ? { valid: false, reason: "required" } : { valid: true };

  if (field.type === "integer" || field.type === "number") {
    if (!/^-?\d+(\.\d+)?$/.test(v)) return { valid: false, reason: "invalid" };
    const n = Number(v);
    if (field.type === "integer" && !Number.isInteger(n)) return { valid: false, reason: "notInteger" };
    if (field.min !== undefined && n < field.min) return { valid: false, reason: "belowMin" };
    if (field.max !== undefined && n > field.max) return { valid: false, reason: "aboveMax" };
    return { valid: true };
  }
  if (field.type === "enum") return field.values!.includes(v) ? { valid: true } : { valid: false, reason: "invalid" };

  // string and email: length rules
  const hasAstral = ASTRAL.test(v);
  const unit = field.lengthUnit;
  const u16 = utf16Length(v);
  const cps = codePointLength(v);
  const lengths = unit === "utf16" ? [u16] : unit === "codepoints" ? [cps] : hasAstral ? [u16, cps] : [u16];
  const verdicts = lengths.map((len): Verdict | undefined => {
    if (field.minLength !== undefined && len < field.minLength) return { valid: false, reason: "tooShort" };
    if (field.maxLength !== undefined && len > field.maxLength) return { valid: false, reason: "tooLong" };
    return undefined;
  });
  if (verdicts.length === 2 && (verdicts[0]?.valid ?? true) !== (verdicts[1]?.valid ?? true)) {
    return { valid: null, reason: `length is ${cps} characters but ${u16} UTF-16 units; the spec does not say which one the limit counts (set lengthUnit)` };
  }
  if (verdicts[0]) return verdicts[0];
  if (field.type === "email" && !EMAIL.test(v)) return { valid: false, reason: "format" };
  if (field.pattern && !new RegExp(field.pattern, "u").test(v)) return { valid: false, reason: "pattern" };
  return { valid: true };
}

const REASON_TEXT: Record<string, string> = {
  required: "required",
  tooShort: "too short",
  tooLong: "too long",
  pattern: "characters not allowed",
  format: "not a valid format",
  belowMin: "below minimum",
  aboveMax: "above maximum",
  notInteger: "not a whole number",
  invalid: "not a valid value",
};

export function expectedText(field: FieldSpec, verdict: Verdict): string {
  if (verdict.valid === true) return "Accepted";
  if (verdict.valid === null) return `QUESTION: ${verdict.reason}`;
  const msg = field.messages?.[verdict.reason as keyof NonNullable<FieldSpec["messages"]>];
  return msg ? `Rejected: "${msg}"` : `Rejected (${REASON_TEXT[verdict.reason] ?? verdict.reason})`;
}

/** Shows long or invisible values readably: `"abcdefghij…" (24 chars)`. */
export function display(v: string): string {
  if (v === "") return '"" (empty)';
  const shown = v.length > 24 ? `${[...v].slice(0, 12).join("")}…` : v;
  const u16 = utf16Length(v);
  const cps = codePointLength(v);
  const chars = (n: number) => `${n} ${n === 1 ? "char" : "chars"}`;
  const len = u16 === cps ? chars(u16) : `${chars(cps)}, ${u16} UTF-16 units`;
  return `"${shown.replace(/ /g, "␣")}" (${len})`;
}

function mk(field: FieldSpec, technique: "EP" | "BVA", title: string, raw: string, priorityValid: Priority, priorityInvalid: Priority, override?: { valid: boolean | null; expected?: string }): TestCase {
  const verdict = override ? undefined : checkValue(field, raw);
  const valid = override ? override.valid : verdict!.valid;
  const expected = override ? (override.expected ?? (valid === true ? "Accepted" : valid === false ? "Rejected" : "QUESTION: expected behaviour not specified")) : expectedText(field, verdict!);
  return {
    id: "",
    technique,
    area: field.label ?? field.name,
    title,
    input: display(raw),
    value: raw,
    expected,
    valid,
    priority: field.priority ?? (valid === true ? priorityValid : priorityInvalid),
  };
}

function typical(field: FieldSpec): string {
  if (field.validExample !== undefined) return field.validExample;
  if (field.type === "email") return "qa.user@example.com";
  if (field.type === "integer" || field.type === "number") {
    const lo = field.min ?? 0;
    const hi = field.max ?? lo + 100;
    return String(Math.floor((lo + hi) / 2));
  }
  if (field.type === "enum") return field.values![0];
  const min = field.minLength ?? 1;
  const max = field.maxLength ?? Math.max(min, 8);
  return fill(field, Math.min(max, Math.max(min, 8)));
}

export function equivalenceClasses(field: FieldSpec): TestCase[] {
  const out: TestCase[] = [];
  const add = (title: string, raw: string) => out.push(mk(field, "EP", title, raw, "P1", "P2"));
  if (!field.classesOnly) {
    switch (field.type) {
      case "boolean":
        add("true", "true");
        add("false", "false");
        break;
      case "enum":
        for (const v of field.values!) add(`listed value ${v}`, v);
        add("value not in the list", "not-a-value");
        add(field.required ? "empty (required)" : "empty (optional)", "");
        break;
      case "integer":
      case "number":
        add("typical valid value", typical(field));
        if (field.min !== undefined) add("well below the minimum", String(field.min - 10));
        if (field.max !== undefined) add("well above the maximum", String(field.max + 10));
        add("not a number", "abc");
        if (field.type === "integer") add("decimal", "1.5");
        add(field.required ? "empty (required)" : "empty (optional)", "");
        break;
      case "email":
        add("valid address", typical(field));
        add(field.required ? "empty (required)" : "empty (optional)", "");
        add("no @", "qa.user.example.com");
        add("nothing before @", "@example.com");
        add("nothing after @", "qa.user@");
        add("no top-level domain", "qa.user@example");
        add("space inside", "qa user@example.com");
        if (field.trim) add("surrounding spaces", `  ${typical(field)}  `);
        break;
      case "string": {
        const ok = typical(field);
        add("typical valid value", ok);
        add(field.required ? "empty (required)" : "empty (optional)", "");
        if (field.trim) {
          add("spaces only", "   ");
          add("valid value with surrounding spaces", `  ${ok}  `);
        } else if (field.required || (field.minLength ?? 0) > 0) {
          add("spaces only (not trimmed)", " ".repeat(Math.max(field.minLength ?? 1, 1)));
        }
        if (field.lowercase) add("upper-case letters (lower-cased before checking)", ok.toUpperCase());
        else if (field.pattern && /[a-z]/.test(ok) && !new RegExp(field.pattern, "u").test(ok.toUpperCase())) add("upper-case letters", ok.toUpperCase());
        if (field.pattern && field.invalidChar) {
          const mid = Math.floor(ok.length / 2);
          add(`character not allowed (${JSON.stringify(field.invalidChar)})`, ok.slice(0, mid) + field.invalidChar + ok.slice(mid + 1));
        }
        if ((field.minLength ?? 0) > 1) add("far below the minimum length", fill(field, 1));
        if (field.maxLength !== undefined) add("far above the maximum length", fill(field, field.maxLength + 10));
        break;
      }
    }
  }
  for (const c of field.classes ?? []) {
    out.push(mk(field, "EP", c.name, c.value, "P1", "P2", { valid: c.valid, expected: c.expected }));
  }
  return dedupe(out);
}

export function boundaryValues(field: FieldSpec): TestCase[] {
  const out: TestCase[] = [];
  const add = (title: string, raw: string) => out.push(mk(field, "BVA", title, raw, "P2", "P2"));
  if (field.classesOnly) return out;
  if (field.type === "string" || field.type === "email") {
    if (field.type === "email") return out; // length limits on e-mail are rarely the point; add them as classes if needed
    const { minLength: min, maxLength: max } = field;
    const lengths = new Set<number>();
    for (const b of [min, max]) if (b !== undefined) [b - 1, b, b + 1].forEach((n) => n >= 0 && lengths.add(n));
    for (const n of [...lengths].sort((a, b) => a - b)) {
      const label = n === min ? "at minimum" : n === max ? "at maximum" : min !== undefined && n === min - 1 ? "just below minimum" : min !== undefined && n === min + 1 ? "just above minimum" : max !== undefined && n === max - 1 ? "just below maximum" : "just above maximum";
      add(`length ${n} (${label})`, fill(field, n));
    }
    if (field.trim && min !== undefined && min > 0) {
      add(`length ${min} after trimming, ${min + 2} before`, ` ${fill(field, min)} `);
      if (min > 1) add(`length ${min - 1} after trimming, ${min + 1} before`, ` ${fill(field, min - 1)} `);
    }
    if (field.unicode && max !== undefined) {
      add(`${max} emoji (each 2 UTF-16 units)`, "😀".repeat(max));
      add(`${max + 1} emoji`, "😀".repeat(max + 1));
      add(`${max - 1} letters + 1 emoji (${max} characters, ${max + 1} UTF-16 units)`, fill(field, max - 1) + "😀");
    }
  }
  if (field.type === "integer" || field.type === "number") {
    const step = field.step ?? 1;
    const vals = new Set<number>();
    for (const b of [field.min, field.max]) if (b !== undefined) [b - step, b, b + step].forEach((n) => vals.add(Number(n.toFixed(6))));
    for (const n of [...vals].sort((a, b) => a - b)) {
      const label = n === field.min ? "at minimum" : n === field.max ? "at maximum" : field.min !== undefined && n < field.min ? "just below minimum" : field.max !== undefined && n > field.max ? "just above maximum" : field.min !== undefined && n === field.min + step ? "just above minimum" : "just below maximum";
      add(`${n} (${label})`, String(n));
    }
  }
  return dedupe(out);
}

/**
 * Removes cases with the same input. When the spec lists a class for an input
 * the generator also produced, the spec's class wins (it comes later) but the
 * case keeps the earlier position.
 */
function dedupe(cases: TestCase[]): TestCase[] {
  const keyOf = (c: TestCase) => `${c.area}\u0000${c.value ?? c.input}`;
  const last = new Map<string, TestCase>();
  for (const c of cases) last.set(keyOf(c), c);
  const out: TestCase[] = [];
  const done = new Set<string>();
  for (const c of cases) {
    const k = keyOf(c);
    if (done.has(k)) continue;
    done.add(k);
    out.push(last.get(k)!);
  }
  return out;
}
