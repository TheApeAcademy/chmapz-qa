import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractFailure } from "../src/analyze.ts";
import type { FlatTest } from "../src/playwright.ts";
import { buildSteps, snippetLines, stepsFromSnippet, stepsFromSource, verifySource } from "../src/steps.ts";
import { result } from "./helpers.ts";

const SPEC = [
  'import { test, expect } from "@playwright/test";', // 1
  "", // 2
  'test("kid signs out", async ({ page }) => {', // 3
  '  await page.goto("/k/club");', // 4
  "  // sign in", // 5
  '  const name = await page.getByTestId("name").innerText();', // 6
  "  await signOut(page);", // 7
  "  await expect(page).toHaveURL(/k/);", // 8
  "});", // 9
].join("\n");

function setup(message: string, errLine = 8) {
  const dir = mkdtempSync(join(tmpdir(), "brb-"));
  writeFileSync(join(dir, "a.spec.ts"), SPEC);
  const test: FlatTest = { file: "a.spec.ts", line: 3, title: "kid signs out", titlePath: ["kid signs out"], tags: [], projectName: "", status: "unexpected", annotations: [], results: [] };
  const f = extractFailure(test, result({ status: "failed", error: { message }, errorLocation: { file: `${dir}/a.spec.ts`, line: errLine, column: 3 } }));
  return { dir, f, lines: SPEC.split("\n") };
}

const frame = (line8: string) => `Error: expect(page).toHaveURL(expected) failed\n\n   7 |   await signOut(page);\n>  8 | ${line8}\n     |   ^`;

describe("snippetLines", () => {
  it("parses Playwright's code frame", () => {
    const m = snippetLines(frame("  await expect(page).toHaveURL(/k/);"));
    expect([...m.keys()]).toEqual([7, 8]);
    expect(m.get(8)).toBe("  await expect(page).toHaveURL(/k/);");
  });
});

describe("verifySource", () => {
  it("matches when the code frame equals the file", () => {
    const { f, lines } = setup(frame("  await expect(page).toHaveURL(/k/);"));
    expect(verifySource(f, lines)).toBe("match");
  });
  it("reports a mismatch when the file changed after the run", () => {
    const { f, lines } = setup(frame("  await expect(page).toHaveURL(/old/);"));
    expect(verifySource(f, lines)).toBe("mismatch");
  });
  it("checks the calling line when the error is inside a helper", () => {
    const { f, lines } = setup("Error: timeout\n    at signOut (/x/helpers.ts:68:5)\n    at /x/a.spec.ts:7:9");
    f.errorLocation = { file: "/x/helpers.ts", line: 68, column: 5 };
    f.specLine = 7;
    expect(verifySource(f, lines)).toBe("match");
    // The stack says line 6 called signOut, but line 6 of the file on disk does not: the file changed.
    const moved = setup("Error: timeout\n    at signOut (/x/helpers.ts:68:5)\n    at /x/a.spec.ts:6:9");
    moved.f.errorLocation = { file: "/x/helpers.ts", line: 68, column: 5 };
    moved.f.specLine = 6;
    expect(verifySource(moved.f, moved.lines)).toBe("mismatch");
  });
  it("is unverified without a frame or stack", () => {
    const { f, lines } = setup("Error: boom");
    f.errorLocation = undefined;
    f.specLine = undefined;
    expect(verifySource(f, lines)).toBe("unverified");
  });
});

describe("stepsFromSource", () => {
  it("lists awaits up to the failing line and marks it", () => {
    const s = stepsFromSource(SPEC.split("\n"), 3, 8)!;
    expect(s.steps).toHaveLength(4);
    expect(s.steps[0]).toContain('page.goto("/k/club")');
    expect(s.failedIndex).toBe(3);
  });
  it("reads to the end of the test when the failing line is unknown", () => {
    expect(stepsFromSource(SPEC.split("\n"), 3)!.steps).toHaveLength(4);
  });
});

describe("buildSteps", () => {
  it("prefers test.step titles from the report", () => {
    const { f } = setup(frame("x"));
    f.result.steps = [{ title: "Before Hooks" }, { title: "open page" }, { title: "sign out", error: { message: "x" } }];
    const s = buildSteps(f);
    expect(s).toMatchObject({ source: "test.step", steps: ["open page", "sign out"], failedIndex: 1 });
  });
  it("uses the source when it matches the run", () => {
    const { f, dir } = setup(frame("  await expect(page).toHaveURL(/k/);"));
    expect(buildSteps(f, dir).source).toBe("spec source");
  });
  it("falls back to the code frame, with a warning, when the source changed", () => {
    const { f, dir } = setup(frame("  await expect(page).toHaveURL(/old/);"));
    const s = buildSteps(f, dir);
    expect(s.source).toBe("error snippet");
    expect(s.warning).toMatch(/changed since this run/);
    expect(s.steps.at(-1)).toContain("/old/");
  });
  it("falls back to the title when nothing else is known", () => {
    const { f } = setup("Error: boom");
    f.errorLocation = undefined;
    expect(buildSteps(f).source).toBe("title only");
  });
});

describe("stepsFromSnippet", () => {
  it("ignores a frame from another file", () => {
    const { f } = setup(frame("x"));
    f.errorLocation = { file: "/x/helpers.ts", line: 8, column: 1 };
    expect(stepsFromSnippet(f)).toBeUndefined();
  });
});
