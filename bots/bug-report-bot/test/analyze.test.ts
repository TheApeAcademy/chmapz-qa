import { describe, expect, it } from "vitest";
import {
  collectFailures,
  differsOnlyInCase,
  extractFailure,
  groupFailures,
  normalize,
  specLineFromStack,
  textSimilarity,
} from "../src/analyze.ts";
import { flattenReport, stripAnsi } from "../src/playwright.ts";
import { STRICT_ERR, TIMEOUT_ERRS, URL_ERR, result, sampleReport } from "./helpers.ts";

describe("flattenReport", () => {
  it("returns one row per test with the describe path, skipping the file-level suite title", () => {
    const rows = flattenReport(sampleReport());
    expect(rows).toHaveLength(5);
    const kid = rows.find((r) => r.title === "kid signs out")!;
    expect(kid.titlePath).toEqual(["kid sign-out", "kid signs out"]);
    expect(kid.tags).toEqual(["@security"]);
    expect(kid.projectName).toBe("chromium");
  });

  it("copes with an empty report", () => {
    expect(flattenReport({ suites: [] })).toEqual([]);
  });
});

describe("stripAnsi", () => {
  it("removes colour codes", () => {
    expect(stripAnsi("\u001b[31mred\u001b[39m plain")).toBe("red plain");
    expect(stripAnsi(undefined)).toBe("");
  });
});

describe("extractFailure", () => {
  const [row] = flattenReport(sampleReport()).filter((r) => r.title === "kid signs out");

  it("reads expected and received values from an assertion error", () => {
    const f = extractFailure(row, row.results[0]);
    expect(f.kind).toBe("assertion");
    expect(f.matcher).toBe("toHaveURL");
    expect(f.expected).toBe("/\\/k\\/club-a28e0e97$/");
    expect(f.received).toBe('"http://localhost:3000/login?kid=1"');
    expect(f.headline).toBe("Error: expect(page).toHaveURL(expected) failed");
  });

  it("describes a strict mode violation as expected 1 element, got N", () => {
    const f = extractFailure(row, result({ status: "failed", error: { message: STRICT_ERR } }));
    expect(f.kind).toBe("strict-mode");
    expect(f.locator).toBe("getByLabel('Email')");
    expect(f.received).toBe("getByLabel('Email') resolved to 2 elements");
  });

  it("describes a timeout and what the test was waiting for", () => {
    const f = extractFailure(row, result({ status: "timedOut", errors: TIMEOUT_ERRS }));
    expect(f.kind).toBe("timeout");
    expect(f.waitingFor).toBe("getByRole('button', { name: 'Sign out' })");
    expect(f.received).toContain("Timed out after 60000 ms while waiting for getByRole");
    expect(f.errorLocation?.line).toBe(68);
  });

  it("takes the matcher from the headline only, not from the quoted code frame", () => {
    const msg = `${STRICT_ERR}\n\n  24 |   await expect(page).toHaveURL(/x/);`;
    const f = extractFailure(row, result({ status: "failed", error: { message: msg } }));
    expect(f.matcher).toBeUndefined();
  });

  it("handles a result with no error text", () => {
    const f = extractFailure(row, result({ status: "failed" }));
    expect(f.message).toBe("(no error message in report)");
    expect(f.kind).toBe("error");
  });
});

describe("specLineFromStack", () => {
  const stack = "at helper (/r/t/team.spec.ts:9:3)\n at /r/t/team.spec.ts:43:16";
  it("skips helper lines above the test and returns the first line inside it", () => {
    expect(specLineFromStack(stack, "team.spec.ts", 13)).toBe(43);
  });
  it("returns undefined when the file is not in the stack", () => {
    expect(specLineFromStack(stack, "other.spec.ts", 1)).toBeUndefined();
  });
});

describe("normalize", () => {
  it("replaces ids, hosts, e-mails, uuids and timestamps", () => {
    expect(normalize("club-a28e0e97 at http://localhost:3000/x")).toBe("club-<id> at http://<host>/x");
    expect(normalize("qa.user@example.com")).toBe("<email>");
    expect(normalize("id 3f2b8c1e-1234-4abc-9def-0123456789ab")).toBe("id <uuid>");
    expect(normalize("at 2026-12-03T16:28:03.285Z")).toBe("at <time>");
  });
  it("keeps ordinary words and short numbers", () => {
    expect(normalize('Expected: "1"   Received: "2"')).toBe('Expected: "1" Received: "2"');
    expect(normalize("deadbeef")).toBe("deadbeef"); // letters only: a word, not an id
  });
});

describe("grouping", () => {
  const failures = collectFailures(flattenReport(sampleReport()));

  it("collects unexpected failures only, by default", () => {
    expect(failures.map((f) => f.test.title)).toEqual(["kid signs out", "org A cannot reach org B", "team invite"]);
  });

  it("includes flaky tests when asked, using the failed attempt", () => {
    const all = collectFailures(flattenReport(sampleReport()), true);
    const flaky = all.find((f) => f.test.title === "retry then pass")!;
    expect(flaky.result.retry).toBe(0);
    expect(flaky.kind).toBe("strict-mode");
  });

  it("puts the same error from different files and clubs in one group", () => {
    const groups = groupFailures(failures);
    expect(groups).toHaveLength(2);
    expect(groups[0].failures.map((f) => f.test.file)).toEqual(["auth.spec.ts", "isolation.spec.ts"]);
    expect(groups[1].failures).toHaveLength(1);
  });

  it("keeps different received values apart", () => {
    const [row] = flattenReport(sampleReport());
    const a = extractFailure(row, result({ status: "failed", error: { message: URL_ERR("club-aaaa1111") } }));
    const b = extractFailure(row, result({ status: "failed", error: { message: URL_ERR("club-bbbb2222").replace("login?kid=1", "home") } }));
    expect(a.signature).not.toBe(b.signature);
    expect(a.signatureHash).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("text comparison helpers", () => {
  it("detects case-only differences", () => {
    expect(differsOnlyInCase("CHAMPZZ", "Champzz")).toBe(true);
    expect(differsOnlyInCase("same", "same")).toBe(false);
    expect(differsOnlyInCase("a", undefined)).toBe(false);
  });
  it("scores word overlap", () => {
    expect(textSimilarity("That email and password do not match.", "That username/email and password do not match.")).toBeGreaterThan(0.7);
    expect(textSimilarity("apples", "oranges")).toBe(0);
  });
});
