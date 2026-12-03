import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { extractFailure, groupFailures } from "../src/analyze.ts";
import { flattenReport, type FlatTest } from "../src/playwright.ts";
import { decideSeverity, ruleMatches, triageHints, validateRuleSet, type RuleSet } from "../src/severity.ts";
import { STRICT_ERR, result } from "./helpers.ts";

const defaults = validateRuleSet(JSON.parse(readFileSync(new URL("../rules/default-rules.json", import.meta.url), "utf8")));

function failure(title: string, message: string, tags: string[] = [], file = "x.spec.ts") {
  const test: FlatTest = { file, line: 1, title, titlePath: [title], tags, projectName: "", status: "unexpected", annotations: [], results: [] };
  return extractFailure(test, result({ status: "failed", error: { message } }));
}

const textErr = (exp: string, rec: string) => `Error: expect(locator).toHaveText(expected) failed\n\nExpected: "${exp}"\nReceived: "${rec}"`;

describe("ruleMatches", () => {
  it("matches on tags, case-insensitively", () => {
    expect(ruleMatches({ id: "t", severity: "High", reason: "", tags: ["@Security"] }, failure("x", "Error", ["@security"]))).toBe(true);
    expect(ruleMatches({ id: "t", severity: "High", reason: "", tags: ["@security"] }, failure("x", "Error"))).toBe(false);
  });

  it("requires every stated condition (AND)", () => {
    const rule = { id: "r", severity: "High" as const, reason: "", title: "payment", error: "timeout" };
    expect(ruleMatches(rule, failure("payment works", "Test timeout of 5ms exceeded."))).toBe(true);
    expect(ruleMatches(rule, failure("payment works", "Error: other"))).toBe(false);
  });

  it("matches the file pattern", () => {
    expect(ruleMatches({ id: "f", severity: "Low", reason: "", file: "visual" }, failure("x", "E", [], "visual/home.spec.ts"))).toBe(true);
  });

  it("never matches a rule with no conditions", () => {
    expect(ruleMatches({ id: "empty", severity: "Critical", reason: "" }, failure("x", "E"))).toBe(false);
  });

  it("detects a case-only text difference", () => {
    expect(ruleMatches({ id: "c", severity: "Low", reason: "", caseOnlyTextDifference: true }, failure("logo", textErr("CHAMPZZ", "Champzz")))).toBe(true);
    expect(ruleMatches({ id: "c", severity: "Low", reason: "", caseOnlyTextDifference: true }, failure("logo", textErr("CHAMPZZ", "Champ")))).toBe(false);
  });
});

describe("decideSeverity", () => {
  const group = (f: ReturnType<typeof failure>) => groupFailures([f])[0];

  it("uses the highest matching severity", () => {
    const d = decideSeverity(group(failure("kid cannot reach org B after sign in", "E")), defaults);
    expect(d.severity).toBe("Critical");
    expect(d.matched.map((r) => r.id)).toEqual(["tenant-isolation", "security-title"]);
  });

  it("rates child-safety tags Critical", () => {
    expect(decideSeverity(group(failure("chat", "E", ["@child-safety"])), defaults).severity).toBe("Critical");
  });

  it("rates @security High", () => {
    expect(decideSeverity(group(failure("headers", "E", ["@security"])), defaults).severity).toBe("High");
  });

  it("rates a case-only wording difference Low", () => {
    expect(decideSeverity(group(failure("logo reads CHAMPZZ", textErr("CHAMPZZ", "Champzz"))), defaults).severity).toBe("Low");
  });

  it("falls back to the default when nothing matches", () => {
    const d = decideSeverity(group(failure("trophy count", textErr("1", "2"))), defaults);
    expect(d.severity).toBe("Medium");
    expect(d.matched).toEqual([]);
    expect(d.reasons[0]).toContain("No rule matched");
  });

  it("accepts a custom rule set", () => {
    const custom: RuleSet = { default: "Low", rules: [{ id: "all-timeouts", severity: "High", reason: "r", error: "timeout" }] };
    expect(decideSeverity(group(failure("x", "Test timeout of 1ms exceeded.")), custom).severity).toBe("High");
    expect(decideSeverity(group(failure("x", "Error: no")), custom).severity).toBe("Low");
  });
});

describe("validateRuleSet", () => {
  it("rejects bad input", () => {
    expect(() => validateRuleSet({})).toThrow(/rules/);
    expect(() => validateRuleSet({ default: "Huge", rules: [] })).toThrow(/default/);
    expect(() => validateRuleSet({ default: "Low", rules: [{ id: "x", severity: "Big" }] })).toThrow(/severity/);
    expect(() => validateRuleSet({ default: "Low", rules: [{ id: "x", severity: "Low", title: "(" }] })).toThrow();
    expect(() => validateRuleSet({ default: "Low", rules: [{ severity: "Low" }] })).toThrow(/id/);
  });
  it("accepts the shipped default rules", () => {
    expect(defaults.rules.length).toBeGreaterThan(5);
  });
});

describe("triageHints", () => {
  const ids = (f: ReturnType<typeof failure>) => triageHints(f).map((h) => h.id);
  it("flags ambiguous locators as likely test defects", () => {
    const h = triageHints(failure("x", STRICT_ERR));
    expect(h[0]).toMatchObject({ id: "ambiguous-locator", likelyType: "Test" });
  });
  it("flags network errors as environment", () => {
    expect(triageHints(failure("x", "Error: page.goto: net::ERR_CONNECTION_REFUSED"))[0].likelyType).toBe("Environment");
  });
  it("flags close wording", () => {
    expect(ids(failure("x", textErr("That email and password do not match.", "That username/email and password do not match.")))).toContain("wording");
  });
  it("flags count changes and missing content", () => {
    expect(ids(failure("x", textErr("1", "2")))).toContain("count");
    expect(ids(failure("x", textErr("hello", "")))).toContain("missing-content");
  });
  it("gives no hint for an unrelated assertion", () => {
    expect(ids(failure("x", "Error: expect(received).toBeTruthy()\n\nReceived: false"))).toEqual([]);
  });
});
