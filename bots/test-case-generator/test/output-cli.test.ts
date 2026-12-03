import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { main } from "../src/cli.ts";
import { generate } from "../src/generate.ts";
import { renderCsv, renderMarkdown, renderPlaywright } from "../src/output.ts";
import { parseSpec } from "../src/spec.ts";

const YAML = `
feature: Demo form
idPrefix: DEMO
fields:
  - { name: code, type: string, required: true, minLength: 2, maxLength: 4 }
decisionTables:
  - name: Gate
    conditions: [{ name: Open }]
    rules: [{ id: R1, when: { Open: Y }, then: Pass }]
pairwise:
  - name: Env
    parameters: { a: [x, y], b: [p, q] }
roles:
  - name: Access
    roles: [admin]
    actions: [edit]
    expect: { admin: { edit: allow } }
`;

describe("parseSpec", () => {
  it("reads YAML and JSON", () => {
    expect(parseSpec(YAML).feature).toBe("Demo form");
    expect(parseSpec(JSON.stringify({ feature: "J", idPrefix: "J" })).idPrefix).toBe("J");
  });
  it("lists every problem in an invalid spec", () => {
    const bad = `
feature: X
idPrefix: "bad prefix"
fields: [{ name: a, type: text }, { name: b, type: string, minLength: 5, maxLength: 2 }]
decisionTables: [{ name: T, conditions: [{ name: C }], rules: [{ id: R1, when: { D: Y }, then: x }, { id: R2, when: { C: maybe } }] }]
pairwise: [{ name: P, parameters: { only: [1] } }]
roles: [{ name: M, roles: [r], actions: [a], expect: { r: { a: perhaps } } }]
`;
    let msg = "";
    try {
      parseSpec(bad);
    } catch (e) {
      msg = (e as Error).message;
    }
    for (const part of ["idPrefix", "type must be", "minLength > maxLength", "unknown condition 'D'", "value 'maybe'", "needs 'then'", "at least 2 parameters", "allow, deny or unknown"]) {
      expect(msg).toContain(part);
    }
  });
});

describe("generate and render", () => {
  const g = generate(parseSpec(YAML));

  it("numbers cases per technique in a fixed order", () => {
    expect(g.cases[0].id).toBe("DEMO-EP-001");
    expect(g.cases.map((c) => c.technique)).toEqual([...g.cases.map((c) => c.technique)].sort((a, b) => ["EP", "BVA", "DT", "PW", "ROLE"].indexOf(a) - ["EP", "BVA", "DT", "PW", "ROLE"].indexOf(b)));
    expect(g.cases.find((c) => c.technique === "ROLE")!.id).toBe("DEMO-ROLE-001");
  });

  it("is deterministic", () => {
    expect(renderMarkdown(generate(parseSpec(YAML)))).toBe(renderMarkdown(g));
  });

  it("renders Markdown with a summary and one section per technique", () => {
    const md = renderMarkdown(g);
    for (const h of ["## Summary", "## Equivalence partitioning", "## Boundary value analysis", "## Decision table: Gate", "## Pairwise (all-pairs) combinations: Env", "## Role and permission matrix: Access"]) {
      expect(md).toContain(h);
    }
    expect(md).toContain("Open questions for the product owner: 1."); // Open=N is a gap
  });

  it("renders CSV with quoting and the raw value", () => {
    const csv = renderCsv(g);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toBe("id,technique,area,title,input,value,expected,valid,priority");
    expect(lines).toHaveLength(g.cases.length + 1);
    expect(csv).toContain('"""" (empty)"'); // a quote inside a field is doubled
    expect(csv).toContain(",question,");
  });

  it("renders a Playwright skeleton with one test.fixme per case", () => {
    const ts = renderPlaywright(g);
    expect(ts.match(/test\.fixme\(/g)).toHaveLength(g.cases.length);
    expect(ts).toContain('import { test } from "@playwright/test";');
  });
});

describe("cli main", () => {
  it("writes md, csv and optionally a spec file", () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const dir = mkdtempSync(join(tmpdir(), "tcg-"));
    writeFileSync(join(dir, "demo.yaml"), YAML);
    expect(main([join(dir, "demo.yaml"), "--out", join(dir, "out"), "--playwright"])).toBe(0);
    for (const f of ["demo.md", "demo.csv", "demo.spec.ts"]) expect(existsSync(join(dir, "out", f))).toBe(true);
    expect(readFileSync(join(dir, "out", "demo.csv"), "utf8")).toContain("DEMO-EP-001");
  });
  it("returns 2 for a missing or invalid spec", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const dir = mkdtempSync(join(tmpdir(), "tcg-"));
    expect(main([join(dir, "nope.yaml")])).toBe(2);
    writeFileSync(join(dir, "bad.yaml"), "feature: x\n");
    expect(main([join(dir, "bad.yaml")])).toBe(2);
  });
});

describe("demo specs", () => {
  const champzz = generate(parseSpec(readFileSync(new URL("../demo/champzz-signup.yaml", import.meta.url), "utf8")));
  it("Champzz sign-up: username rules from signUpSchema", () => {
    const u = champzz.cases.filter((c) => c.area === "Username" && c.technique === "BVA");
    expect(u.filter((c) => c.valid === true).map((c) => c.value!.trim().length)).toEqual([3, 4, 23, 24, 3]);
  });
  it("Champzz sign-up: the decision table finds the 2 unspecified email-path combinations", () => {
    expect(champzz.decisions[0].rows.filter((r) => r.status === "gap")).toHaveLength(2);
  });
  it("Spotify: name over 100 and description over 300 are rejected", () => {
    const sp = generate(parseSpec(readFileSync(new URL("../demo/spotify-playlist-rename.yaml", import.meta.url), "utf8")));
    const over = sp.cases.filter((c) => c.technique === "BVA" && c.title.includes("just above maximum"));
    expect(over.map((c) => [c.area, c.value!.length, c.valid])).toEqual([
      ["Playlist name", 101, false],
      ["Playlist description", 301, false],
    ]);
  });
});
