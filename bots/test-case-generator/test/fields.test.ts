import { describe, expect, it } from "vitest";
import { boundaryValues, checkValue, display, equivalenceClasses, expectedText, fill } from "../src/fields.ts";
import type { FieldSpec } from "../src/spec.ts";

const username: FieldSpec = {
  name: "username",
  type: "string",
  required: true,
  trim: true,
  lowercase: true,
  minLength: 3,
  maxLength: 24,
  pattern: "^[a-z0-9._]{3,24}$",
  invalidChar: "-",
  validExample: "qa_ada",
  messages: { pattern: "Bad username" },
};

describe("checkValue (the oracle)", () => {
  it("applies trim and lower-case before checking", () => {
    expect(checkValue(username, "  QA_ADA  ")).toEqual({ valid: true });
  });
  it("reports required, too short, too long and pattern", () => {
    expect(checkValue(username, "")).toEqual({ valid: false, reason: "required" });
    expect(checkValue(username, "   ")).toEqual({ valid: false, reason: "required" });
    expect(checkValue(username, "ab")).toEqual({ valid: false, reason: "tooShort" });
    expect(checkValue(username, "a".repeat(25))).toEqual({ valid: false, reason: "tooLong" });
    expect(checkValue(username, "qa-ada")).toEqual({ valid: false, reason: "pattern" });
  });
  it("accepts empty when the field is optional", () => {
    expect(checkValue({ name: "e", type: "email" }, "")).toEqual({ valid: true });
  });
  it("checks e-mail format", () => {
    const email: FieldSpec = { name: "e", type: "email" };
    expect(checkValue(email, "a@b.co").valid).toBe(true);
    for (const bad of ["a.b.co", "@b.co", "a@", "a@b", "a b@c.co"]) expect(checkValue(email, bad).valid).toBe(false);
  });
  it("checks numbers", () => {
    const age: FieldSpec = { name: "age", type: "integer", min: 4, max: 12, required: true };
    expect(checkValue(age, "4").valid).toBe(true);
    expect(checkValue(age, "3")).toEqual({ valid: false, reason: "belowMin" });
    expect(checkValue(age, "13")).toEqual({ valid: false, reason: "aboveMax" });
    expect(checkValue(age, "4.5")).toEqual({ valid: false, reason: "notInteger" });
    expect(checkValue(age, "x")).toEqual({ valid: false, reason: "invalid" });
  });
  it("checks enums and booleans", () => {
    expect(checkValue({ name: "r", type: "enum", values: ["a", "b"] }, "c").valid).toBe(false);
    expect(checkValue({ name: "b", type: "boolean" }, "true").valid).toBe(true);
    expect(checkValue({ name: "b", type: "boolean" }, "yes").valid).toBe(false);
  });
  it("turns an emoji at the limit into a question when the length unit is not set", () => {
    const f: FieldSpec = { name: "n", type: "string", maxLength: 2 };
    expect(checkValue(f, "😀😀").valid).toBeNull();
    expect(checkValue({ ...f, lengthUnit: "codepoints" }, "😀😀").valid).toBe(true);
    expect(checkValue({ ...f, lengthUnit: "utf16" }, "😀😀").valid).toBe(false);
    expect(checkValue(f, "😀😀😀").valid).toBe(false); // too long either way
  });
});

describe("expectedText and display", () => {
  it("uses the spec's message when there is one", () => {
    expect(expectedText(username, { valid: false, reason: "pattern" })).toBe('Rejected: "Bad username"');
    expect(expectedText(username, { valid: false, reason: "tooLong" })).toBe("Rejected (too long)");
    expect(expectedText(username, { valid: true })).toBe("Accepted");
    expect(expectedText(username, { valid: null, reason: "why" })).toBe("QUESTION: why");
  });
  it("shows lengths and makes spaces visible", () => {
    expect(display("")).toBe('"" (empty)');
    expect(display(" a")).toBe('"␣a" (2 chars)');
    expect(display("x")).toBe('"x" (1 char)');
    expect(display("😀")).toBe('"😀" (1 char, 2 UTF-16 units)');
    expect(display("a".repeat(30))).toBe('"aaaaaaaaaaaa…" (30 chars)');
  });
  it("fills values deterministically from the fill characters", () => {
    expect(fill({ name: "x", type: "string", fillChars: "ab" }, 5)).toBe("ababa");
    expect(fill({ name: "x", type: "string" }, 3)).toBe("abc");
  });
});

describe("equivalenceClasses", () => {
  const cases = equivalenceClasses(username);
  const titles = cases.map((c) => c.title);
  it("covers valid, empty, trim, case, invalid character and length classes", () => {
    expect(titles).toEqual([
      "typical valid value",
      "empty (required)",
      "spaces only",
      "valid value with surrounding spaces",
      "upper-case letters (lower-cased before checking)",
      'character not allowed ("-")',
      "far below the minimum length",
      "far above the maximum length",
    ]);
  });
  it("gives each case an expected result from the oracle", () => {
    expect(cases.find((c) => c.title.startsWith("upper"))!.expected).toBe("Accepted");
    expect(cases.find((c) => c.title.startsWith("character"))!.expected).toBe('Rejected: "Bad username"');
  });
  it("lets a class in the spec replace a generated case with the same input", () => {
    const f: FieldSpec = { name: "n", type: "string", required: true, classes: [{ name: "empty name", value: "", valid: null, expected: "QUESTION: ?" }] };
    const list = equivalenceClasses(f);
    const empties = list.filter((c) => c.value === "");
    expect(empties).toHaveLength(1);
    expect(empties[0]).toMatchObject({ title: "empty name", valid: null });
    expect(list.indexOf(empties[0])).toBe(1); // keeps the generated case's position
  });
  it("uses only listed classes when classesOnly is set", () => {
    const f: FieldSpec = { name: "next", type: "string", classesOnly: true, classes: [{ name: "x", value: "//evil", valid: true, expected: "Ignored" }] };
    expect(equivalenceClasses(f).map((c) => c.expected)).toEqual(["Ignored"]);
    expect(boundaryValues(f)).toEqual([]);
  });
  it("handles enum, number and e-mail fields", () => {
    expect(equivalenceClasses({ name: "r", type: "enum", values: ["a", "b"], required: true })).toHaveLength(4);
    expect(equivalenceClasses({ name: "n", type: "integer", min: 1, max: 9 }).map((c) => c.title)).toContain("decimal");
    expect(equivalenceClasses({ name: "e", type: "email" }).filter((c) => c.valid === false)).toHaveLength(5);
  });
  it("treats spaces as content when the field is not trimmed", () => {
    const pw: FieldSpec = { name: "pw", type: "string", required: true, minLength: 8 };
    const c = equivalenceClasses(pw).find((x) => x.title.startsWith("spaces only"))!;
    expect(c.value).toBe("        ");
    expect(c.valid).toBe(true);
  });
});

describe("boundaryValues", () => {
  it("tests min-1, min, min+1, max-1, max, max+1 and trim boundaries", () => {
    const cases = boundaryValues(username);
    expect(cases.map((c) => c.value!.length)).toEqual([2, 3, 4, 23, 24, 25, 5, 4]);
    expect(cases.map((c) => c.valid)).toEqual([false, true, true, true, true, false, true, false]);
  });
  it("adds emoji cases for unicode fields", () => {
    const cases = boundaryValues({ name: "n", type: "string", maxLength: 3, unicode: true });
    expect(cases.filter((c) => c.valid === null)).toHaveLength(2);
  });
  it("tests number boundaries with the step", () => {
    const cases = boundaryValues({ name: "p", type: "number", min: 0, max: 1, step: 0.5 });
    expect(cases.map((c) => c.value)).toEqual(["-0.5", "0", "0.5", "1", "1.5"]);
    expect(cases.map((c) => c.valid)).toEqual([false, true, true, true, false]);
  });
  it("skips lengths below zero", () => {
    expect(boundaryValues({ name: "x", type: "string", minLength: 0, maxLength: 2 }).map((c) => c.value!.length)).toEqual([0, 1, 2, 3]);
  });
});
