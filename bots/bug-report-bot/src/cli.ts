#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { collectFailures, groupFailures } from "./analyze.ts";
import { flattenReport, type PwReport } from "./playwright.ts";
import { renderDefect, renderIndex, type RunContext } from "./render.ts";
import { validateRuleSet } from "./severity.ts";

const HELP = `bug-report-bot: write a defect report for each distinct failure in a Playwright JSON report.

Usage:
  node src/cli.ts <report.json> [options]

Options:
  --out <dir>            Output folder (default: ./defects)
  --rules <file.json>    Severity rules (default: rules/default-rules.json)
  --source-root <dir>    Folder holding the spec files, to list steps from the test source
  --base-url <url>       Base URL the tests ran against
  --commit <sha>         Build or commit under test (else read from report metadata)
  --browser <text>       Browser/device, when the project name does not say it
  --env <text>           Environment name (e.g. "Local staging")
  --id-prefix <text>     Prefix for report IDs (default: BUG)
  --include-flaky        Also report tests that failed and then passed on retry
  --github-json          Also write issues.json (GitHub "create issue" payloads)
  -h, --help             Show this help

Exit code: 0 when reports were written (or there were no failures), 2 on bad input.`;

export function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      out: { type: "string", default: "defects" },
      rules: { type: "string" },
      "source-root": { type: "string" },
      "base-url": { type: "string" },
      commit: { type: "string" },
      browser: { type: "string" },
      env: { type: "string" },
      "id-prefix": { type: "string", default: "BUG" },
      "include-flaky": { type: "boolean", default: false },
      "github-json": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(HELP);
    return values.help ? 0 : 2;
  }
  const reportPath = resolve(positionals[0]);
  if (!existsSync(reportPath)) {
    console.error(`Report not found: ${reportPath}`);
    return 2;
  }
  let report: PwReport;
  try {
    report = JSON.parse(readFileSync(reportPath, "utf8")) as PwReport;
  } catch (e) {
    console.error(`Not valid JSON: ${reportPath}: ${(e as Error).message}`);
    return 2;
  }
  if (!Array.isArray(report.suites)) {
    console.error("This does not look like a Playwright JSON report (no 'suites' array).");
    return 2;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const rulesPath = values.rules ? resolve(values.rules) : join(here, "..", "rules", "default-rules.json");
  const rules = validateRuleSet(JSON.parse(readFileSync(rulesPath, "utf8")));

  const outDir = resolve(values.out!);
  mkdirSync(outDir, { recursive: true });
  const ctx: RunContext = {
    reportPath,
    reportLink: relative(outDir, reportPath).split("\\").join("/"),
    baseUrl: values["base-url"],
    commit: values.commit,
    browser: values.browser,
    envName: values.env,
    sourceRoot: values["source-root"] ? resolve(values["source-root"]) : undefined,
    idPrefix: values["id-prefix"]!,
    fileExists: existsSync,
  };

  const failures = collectFailures(flattenReport(report), values["include-flaky"]);
  const groups = groupFailures(failures);
  const defects = groups.map((g, i) => renderDefect(i, g, report, rules, ctx));
  for (const d of defects) writeFileSync(join(outDir, `${d.id}.md`), d.markdown);
  writeFileSync(join(outDir, "index.md"), renderIndex(defects, report, ctx, failures.length));
  if (values["github-json"]) writeFileSync(join(outDir, "issues.json"), JSON.stringify(defects.map((d) => d.issue), null, 2) + "\n");

  console.log(`${failures.length} failed tests -> ${defects.length} defect reports in ${relative(process.cwd(), outDir) || "."}`);
  for (const d of defects) console.log(`  ${d.id}  ${d.severity.severity.padEnd(8)} x${d.group.failures.length}  ${d.title}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
