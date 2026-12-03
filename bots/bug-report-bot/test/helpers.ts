import type { PwReport, PwResult, PwSpec } from "../src/playwright.ts";

export function result(partial: Partial<PwResult> = {}): PwResult {
  return { status: "passed", duration: 100, retry: 0, attachments: [], ...partial };
}

export function spec(title: string, file: string, line: number, results: PwResult[], status: "expected" | "unexpected" | "flaky" | "skipped", tags: string[] = []): PwSpec {
  return { title, file, line, tags, tests: [{ projectName: "chromium", status, results }] };
}

export const URL_ERR = (club: string) =>
  `\u001b[31mError: expect(page).toHaveURL(expected) failed\u001b[39m\n\nExpected pattern: /\\/k\\/${club}$/\nReceived string:  "http://localhost:3000/login?kid=1"\nTimeout: 5000ms`;

export const STRICT_ERR =
  "Error: locator.fill: Error: strict mode violation: getByLabel('Email') resolved to 2 elements:\n    1) <input name=\"email\"/>\n    2) <input name=\"email\"/>";

export const TIMEOUT_ERRS = [
  { message: "Test timeout of 60000ms exceeded." },
  {
    location: { file: "/repo/tests/helpers.ts", line: 68, column: 56 },
    message:
      "Error: locator.click: Test timeout of 60000ms exceeded.\nCall log:\n  - waiting for getByRole('button', { name: 'Sign out' })\n\n    at signOut (/repo/tests/helpers.ts:68:56)\n    at /repo/tests/team.spec.ts:43:16",
  },
];

/** A small report: nested describe, a pass, two failures with the same cause, one timeout, one flaky test. */
export function sampleReport(): PwReport {
  return {
    config: { version: "1.63.0", metadata: { actualWorkers: 1, gitCommit: { shortHash: "abc1234" } } },
    stats: { startTime: "2026-12-03T10:00:00.000Z", duration: 1000, expected: 1, unexpected: 3, flaky: 1, skipped: 0 },
    suites: [
      {
        title: "auth.spec.ts",
        file: "auth.spec.ts",
        specs: [spec("passes", "auth.spec.ts", 3, [result()], "expected")],
        suites: [
          {
            title: "kid sign-out",
            file: "auth.spec.ts",
            specs: [
              spec("kid signs out", "auth.spec.ts", 10, [result({ status: "failed", error: { message: URL_ERR("club-a28e0e97") }, errorLocation: { file: "/repo/tests/auth.spec.ts", line: 14, column: 3 } })], "unexpected", ["@security"]),
            ],
          },
        ],
      },
      {
        title: "isolation.spec.ts",
        file: "isolation.spec.ts",
        specs: [
          spec("org A cannot reach org B", "isolation.spec.ts", 4, [result({ status: "failed", error: { message: URL_ERR("club-c83337c2") }, attachments: [{ name: "trace", contentType: "application/zip", path: "/nowhere/trace.zip" }] })], "unexpected"),
          spec("team invite", "isolation.spec.ts", 20, [result({ status: "timedOut", duration: 60000, errors: TIMEOUT_ERRS })], "unexpected"),
          spec("retry then pass", "isolation.spec.ts", 50, [result({ status: "failed", error: { message: STRICT_ERR } }), result({ retry: 1 })], "flaky"),
        ],
      },
    ],
  };
}
