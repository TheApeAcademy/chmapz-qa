import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { collectFailures, groupFailures } from "../src/analyze.ts";
import { main } from "../src/cli.ts";
import { flattenReport } from "../src/playwright.ts";
import { renderDefect, renderIndex, type RunContext } from "../src/render.ts";
import { validateRuleSet } from "../src/severity.ts";
import { sampleReport } from "./helpers.ts";

const rules = validateRuleSet(JSON.parse(readFileSync(new URL("../rules/default-rules.json", import.meta.url), "utf8")));
const ctx: RunContext = { reportPath: "/r/report.json", reportLink: "../report.json", idPrefix: "TST", fileExists: () => false, baseUrl: "http://localhost:3000" };

describe("renderDefect", () => {
  const report = sampleReport();
  const groups = groupFailures(collectFailures(flattenReport(report)));
  const d = renderDefect(0, groups[0], report, rules, ctx);

  it("numbers reports and builds a title from the first occurrence", () => {
    expect(d.id).toBe("TST-001");
    expect(d.title).toBe('[auth and 1 more] kid signs out: expected /\\/k\\/club-a28e0e97$/, got "http://localhost:3000/login?kid=1"');
  });

  it("has every section of the defect format", () => {
    for (const h of ["## Environment", "## Steps to reproduce", "## Expected", "## Actual", "## Root cause", "## Impact", "## Suggested next step", "## Evidence", "## Occurrences (2)"]) {
      expect(d.markdown).toContain(h);
    }
  });

  it("fills the environment from flags and report metadata", () => {
    expect(d.markdown).toContain("| Base URL | http://localhost:3000 |");
    expect(d.markdown).toContain("| Build / commit | abc1234 |");
    expect(d.markdown).toContain("| Playwright | 1.63.0 |");
  });

  it("says when an attachment is not on this machine", () => {
    expect(d.markdown).toContain("/nowhere/trace.zip` (not found on this machine");
  });

  it("builds a GitHub issue payload with severity and hint labels", () => {
    expect(d.issue.labels).toEqual(["bug", "severity:critical", "needs-triage", "hint:navigation"]);
    expect(d.issue.body).toBe(d.markdown);
  });

  it("writes an index with counts", () => {
    const idx = renderIndex([d], report, ctx, 3);
    expect(idx).toContain("3 failed tests grouped into 1 reports");
    expect(idx).toContain("[TST-001](TST-001.md) | Critical | 2 |");
  });
});

describe("cli main", () => {
  const quiet = () => vi.spyOn(console, "log").mockImplementation(() => {});

  it("writes one file per defect, an index and issues.json", () => {
    quiet();
    const dir = mkdtempSync(join(tmpdir(), "brb-cli-"));
    const reportPath = join(dir, "report.json");
    writeFileSync(reportPath, JSON.stringify(sampleReport()));
    const code = main([reportPath, "--out", join(dir, "out"), "--github-json", "--id-prefix", "QA"]);
    expect(code).toBe(0);
    expect(existsSync(join(dir, "out", "QA-001.md"))).toBe(true);
    expect(existsSync(join(dir, "out", "QA-002.md"))).toBe(true);
    expect(existsSync(join(dir, "out", "QA-003.md"))).toBe(false);
    const issues = JSON.parse(readFileSync(join(dir, "out", "issues.json"), "utf8"));
    expect(issues).toHaveLength(2);
  });

  it("returns 2 for a missing or non-Playwright file", () => {
    quiet();
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const dir = mkdtempSync(join(tmpdir(), "brb-cli-"));
    expect(main([join(dir, "missing.json")])).toBe(2);
    writeFileSync(join(dir, "x.json"), JSON.stringify({ hello: 1 }));
    expect(main([join(dir, "x.json")])).toBe(2);
    writeFileSync(join(dir, "bad.json"), "{");
    expect(main([join(dir, "bad.json")])).toBe(2);
    expect(err).toHaveBeenCalled();
  });

  it("prints help", () => {
    const log = quiet();
    expect(main(["--help"])).toBe(0);
    expect(log.mock.calls[0][0]).toContain("Usage:");
  });
});

describe("real Champzz Run 002 report (products/champzz/evidence)", () => {
  const path = new URL("../../../products/champzz/evidence/2026-12-03-e2e-local.json", import.meta.url);
  const report = JSON.parse(readFileSync(path, "utf8"));
  const failures = collectFailures(flattenReport(report));
  const groups = groupFailures(failures);

  it("finds the 14 failures recorded in the run stats", () => {
    expect(report.stats.unexpected).toBe(14);
    expect(failures).toHaveLength(14);
  });

  it("groups them into 10 signatures, one per root cause in the manual triage", () => {
    expect(groups.map((g) => g.failures.length)).toEqual([1, 4, 2, 1, 1, 1, 1, 1, 1, 1]);
  });

  it("groups the two kid sign-out failures (TD-010) across 03-auth and 04-isolation", () => {
    const g = groups[2];
    expect(g.failures.map((f) => f.test.file)).toEqual(["03-auth.spec.ts", "04-isolation.spec.ts"]);
  });
});
