import { basename } from "node:path";
import type { DefectGroup, Failure } from "./analyze.ts";
import type { PwReport } from "./playwright.ts";
import { decideSeverity, triageHints, type RuleSet, type SeverityDecision, type TriageHint } from "./severity.ts";
import { buildSteps, type StepList } from "./steps.ts";

export interface RunContext {
  reportPath: string;
  /** Link to the report as written in the output (relative to the output folder). */
  reportLink: string;
  baseUrl?: string;
  commit?: string;
  browser?: string;
  envName?: string;
  sourceRoot?: string;
  idPrefix: string;
  /** Checks whether an attachment path exists (injected so tests need no files). */
  fileExists: (p: string) => boolean;
}

export interface DefectReport {
  id: string;
  title: string;
  severity: SeverityDecision;
  hints: TriageHint[];
  steps: StepList;
  group: DefectGroup;
  markdown: string;
  issue: { title: string; body: string; labels: string[] };
}

const fence = "```";

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 3) + "...";
}

function specName(file: string): string {
  return basename(file).replace(/\.(spec|test)\.[cm]?[jt]sx?$/, "");
}

export function shortActual(f: Failure): string {
  if (f.kind === "strict-mode") return `${f.locator} matched more than one element`;
  if (f.kind === "timeout") return `timed out${f.waitingFor ? ` waiting for ${f.waitingFor}` : ""}`;
  if (f.received !== undefined && f.expected !== undefined) return `expected ${f.expected}, got ${f.received}`;
  return f.headline.replace(/^Error:\s*/, "");
}

export function defectTitle(g: DefectGroup): string {
  const f = g.failures[0];
  const where = g.failures.length > 1 ? `${specName(f.test.file)} and ${g.failures.length - 1} more` : specName(f.test.file);
  return truncate(`[${where}] ${f.test.title}: ${shortActual(f)}`, 160);
}

function environment(report: PwReport, ctx: RunContext, f: Failure): string[] {
  const meta = (report.config?.metadata ?? {}) as Record<string, unknown>;
  const git = meta.gitCommit as { hash?: string; shortHash?: string } | undefined;
  const commit = ctx.commit ?? git?.shortHash ?? git?.hash;
  const project = f.test.projectName || "(unnamed project)";
  const rows: [string, string][] = [
    ["Environment", ctx.envName ?? "Not given (use --env)"],
    ["Base URL", ctx.baseUrl ?? "Not given (use --base-url)"],
    ["Build / commit", commit ?? "Not given (use --commit)"],
    ["Browser / project", ctx.browser ? `${ctx.browser} (project: ${project})` : project],
    ["Playwright", report.config?.version ?? "not recorded"],
    ["Workers", String(meta.actualWorkers ?? report.config?.workers ?? "not recorded")],
    ["Run started", report.stats?.startTime ?? "not recorded"],
    ["Attempt", `retry ${f.result.retry}, ${f.result.status}, ${Math.round(f.result.duration)} ms`],
  ];
  return ["| Field | Value |", "|---|---|", ...rows.map(([k, v]) => `| ${k} | ${v.replace(/\|/g, "\\|")} |`)];
}

function evidence(g: DefectGroup, ctx: RunContext): string[] {
  const out = [`- Playwright JSON report: [${basename(ctx.reportPath)}](${ctx.reportLink})`];
  for (const f of g.failures) {
    const loc = f.errorLocation ? `${basename(f.errorLocation.file)}:${f.errorLocation.line}` : "not recorded";
    out.push(`- \`${f.test.file}:${f.test.line}\` "${f.test.title}": error raised at ${loc}${f.specLine ? `, test line ${f.specLine}` : ""}`);
    for (const a of f.result.attachments ?? []) {
      if (!a.path) {
        out.push(`  - ${a.name} (${a.contentType}): inline in the report`);
        continue;
      }
      const present = ctx.fileExists(a.path);
      out.push(`  - ${a.name} (${a.contentType}): \`${a.path}\`${present ? "" : " (not found on this machine; the path is from the machine that ran the tests)"}`);
    }
  }
  return out;
}

export function renderDefect(index: number, g: DefectGroup, report: PwReport, rules: RuleSet, ctx: RunContext): DefectReport {
  const id = `${ctx.idPrefix}-${String(index + 1).padStart(3, "0")}`;
  const f = g.failures[0];
  const title = defectTitle(g);
  const severity = decideSeverity(g, rules);
  const hintMap = new Map<string, TriageHint>();
  for (const x of g.failures) for (const h of triageHints(x)) hintMap.set(h.id, h);
  const hints = [...hintMap.values()];
  const steps = buildSteps(f, ctx.sourceRoot);
  const likely = [...new Set(hints.map((h) => h.likelyType).filter((t) => t !== "Unknown"))];

  const md: string[] = [];
  md.push(`# ${id}: ${title}`, "");
  md.push("| Field | Value |", "|---|---|");
  md.push(`| Suggested severity | **${severity.severity}** |`);
  md.push(`| Priority | To be set at triage |`);
  md.push(`| Defect type | Not classified (${likely.length ? `hints point to: ${likely.join(", ")}` : hints.length ? "hints do not point to a type" : "no hint"}) |`);
  md.push(`| Occurrences | ${g.failures.length} |`);
  md.push(`| Error signature | \`${g.signatureHash}\` |`);
  md.push("");
  md.push("## Environment", "", ...environment(report, ctx, f), "");
  md.push(`## Steps to reproduce`, "", `Source: ${steps.source}.`, "");
  if (steps.warning) md.push(`> Note: ${steps.warning}`, "");
  steps.steps.forEach((s, i) => md.push(`${i + 1}. ${s}${steps.failedIndex === i ? " **<- fails here**" : ""}`));
  md.push("");
  md.push("## Expected", "", f.expected ? `\`${f.expected}\`` : `The test "${f.test.title}" passes.`, "");
  md.push("## Actual", "", f.received ? `\`${f.received}\`` : f.headline, "");
  md.push(`${fence}text`, truncate(f.message, 1500), fence, "");
  md.push("## Root cause", "", "Not known. To be confirmed at triage.", "");
  md.push("## Impact", "", ...severity.reasons.map((r) => `- ${r}`), "");
  md.push("## Suggested next step", "");
  if (hints.length) hints.forEach((h) => md.push(`- ${h.text} (hint \`${h.id}\`${h.likelyType === "Unknown" ? "" : `, likely ${h.likelyType.toLowerCase()} defect`})`));
  else md.push("- Reproduce locally with the trace on (`--trace on`) and read the failing step.");
  md.push("");
  md.push("## Evidence", "", ...evidence(g, ctx), "");
  md.push(`## Occurrences (${g.failures.length})`, "");
  md.push("| # | Test | Location | Project | Status | Duration (ms) |", "|---|---|---|---|---|---|");
  g.failures.forEach((x, i) =>
    md.push(`| ${i + 1} | ${x.test.titlePath.join(" > ").replace(/\|/g, "\\|")} | ${x.test.file}:${x.test.line} | ${x.test.projectName || "(unnamed)"} | ${x.result.status} | ${Math.round(x.result.duration)} |`),
  );
  md.push("");

  const markdown = md.join("\n");
  const labels = ["bug", `severity:${severity.severity.toLowerCase()}`, "needs-triage", ...hints.map((h) => `hint:${h.id}`)];
  return {
    id,
    title,
    severity,
    hints,
    steps,
    group: g,
    markdown,
    issue: { title: `${id}: ${title}`, body: markdown, labels },
  };
}

export function renderIndex(defects: DefectReport[], report: PwReport, ctx: RunContext, totalFailures: number): string {
  const s = report.stats ?? {};
  const md: string[] = [];
  md.push("# Defect reports", "");
  md.push(`Source: [${basename(ctx.reportPath)}](${ctx.reportLink}). Run started ${s.startTime ?? "not recorded"}.`, "");
  md.push(`Tests: ${s.expected ?? "?"} passed, ${s.unexpected ?? "?"} failed, ${s.flaky ?? "?"} flaky, ${s.skipped ?? "?"} skipped.`, "");
  md.push(`${totalFailures} failed tests grouped into ${defects.length} reports by error signature.`, "");
  md.push("| ID | Suggested severity | Occurrences | Title | Hints |", "|---|---|---|---|---|");
  for (const d of defects) {
    md.push(`| [${d.id}](${d.id}.md) | ${d.severity.severity} | ${d.group.failures.length} | ${d.title.replace(/\|/g, "\\|")} | ${d.hints.map((h) => h.id).join(", ") || "-"} |`);
  }
  md.push("", "Severity is a suggestion from the rules file; a person sets the final severity, priority and defect type at triage.", "");
  return md.join("\n");
}
