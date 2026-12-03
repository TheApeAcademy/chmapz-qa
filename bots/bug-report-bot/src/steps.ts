import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { Failure } from "./analyze.ts";
import type { PwStep } from "./playwright.ts";

export interface StepList {
  source: "test.step" | "annotations" | "spec source" | "error snippet" | "title only";
  steps: string[];
  /** Index of the step that failed, when known. */
  failedIndex?: number;
  /** Shown in the report when the steps may not match the run. */
  warning?: string;
}

const MAX_STEPS = 25;
const STATEMENT = /^(await |expect\(|const .*= await |let .*= await )/;

/** Picks the best available description of what the test did, in order of reliability. */
export function buildSteps(f: Failure, sourceRoot?: string): StepList {
  const fromSteps = stepsFromReport(f.result.steps ?? []);
  if (fromSteps.steps.length) return fromSteps;

  const ann = f.test.annotations.filter((a) => a.type === "step" && a.description).map((a) => a.description!);
  if (ann.length) return { source: "annotations", steps: ann };

  const titleOnly: StepList = {
    source: "title only",
    steps: [`Run the test "${f.test.titlePath.join(" > ")}" (${f.test.file}:${f.test.line}).`],
  };

  if (sourceRoot) {
    const path = join(sourceRoot, f.test.file);
    if (existsSync(path)) {
      const lines = readFileSync(path, "utf8").split("\n");
      const check = verifySource(f, lines);
      if (check !== "mismatch") {
        const src = stepsFromSource(lines, f.test.line, f.specLine);
        if (src) {
          if (check === "unverified") src.warning = "The spec file could not be checked against this run; steps are from the current source.";
          return src;
        }
      } else {
        const snip = stepsFromSnippet(f);
        const warning = "The spec file has changed since this run, so steps were not taken from it.";
        if (snip) return { ...snip, warning: `${warning} Only the lines shown in the error snippet are listed.` };
        return { ...titleOnly, warning };
      }
    }
  }
  const snip = stepsFromSnippet(f);
  return snip ?? titleOnly;
}

function stepsFromReport(steps: PwStep[]): StepList {
  const out: string[] = [];
  let failedIndex: number | undefined;
  for (const s of steps) {
    if (/^(Before|After) Hooks$/.test(s.title)) continue;
    if (s.error && failedIndex === undefined) failedIndex = out.length;
    out.push(s.title);
  }
  return { source: "test.step", steps: out, failedIndex };
}

/** Lines of the code frame Playwright prints in the error, keyed by line number. */
export function snippetLines(message: string): Map<number, string> {
  const out = new Map<number, string>();
  for (const m of message.matchAll(/^\s*>?\s*(\d+) \|(.*)$/gm)) {
    out.set(Number(m[1]), m[2].replace(/^ /, ""));
  }
  return out;
}

/**
 * Checks that the spec file on disk is the one that ran: the code frame in the
 * error must match it, or the spec line in the stack must call the helper that failed.
 */
export function verifySource(f: Failure, lines: string[]): "match" | "mismatch" | "unverified" {
  const loc = f.errorLocation;
  if (loc && basename(loc.file) === basename(f.test.file)) {
    const snip = snippetLines(f.message);
    if (snip.size) {
      for (const [n, text] of snip) {
        if ((lines[n - 1] ?? "").trim() !== text.trim()) return "mismatch";
      }
      return "match";
    }
  }
  if (f.specLine) {
    const frames = [...f.message.matchAll(/^\s*at (?:(\S+) \()?(\S+?):(\d+):\d+\)?$/gm)];
    const idx = frames.findIndex((m) => basename(m[2]) === basename(f.test.file) && Number(m[3]) === f.specLine);
    const caller = idx > 0 ? frames[idx - 1][1] : undefined;
    if (caller) return (lines[f.specLine - 1] ?? "").includes(`${caller}(`) ? "match" : "mismatch";
  }
  return "unverified";
}

/** Reads the test body from its first line to the failing line and keeps awaits and expectations. */
export function stepsFromSource(lines: string[], testLine: number, failLine?: number): StepList | undefined {
  const start = testLine; // 1-based line of `test(...)`; body starts on the next line
  let end = failLine && failLine > testLine ? failLine : undefined;
  if (end === undefined) {
    for (let i = start; i < lines.length; i++) {
      if (/^\}\);?\s*$/.test(lines[i])) {
        end = i + 1;
        break;
      }
    }
  }
  if (end === undefined) return undefined;
  const steps: string[] = [];
  let failedIndex: number | undefined;
  for (let i = start; i < end && i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t || t.startsWith("//")) continue;
    if (STATEMENT.test(t) || failLine === i + 1) {
      steps.push(`\`${t.replace(/;$/, "")}\` (line ${i + 1})`);
      if (failLine === i + 1) failedIndex = steps.length - 1;
    }
  }
  if (!steps.length) return undefined;
  if (steps.length > MAX_STEPS) {
    const dropped = steps.length - MAX_STEPS;
    return {
      source: "spec source",
      steps: [`(${dropped} earlier statements omitted)`, ...steps.slice(-MAX_STEPS)],
      failedIndex: failedIndex === undefined ? undefined : failedIndex - dropped + 1,
    };
  }
  return { source: "spec source", steps, failedIndex };
}

/** Steps from the code frame in the error message, when it shows the spec file itself. */
export function stepsFromSnippet(f: Failure): StepList | undefined {
  if (!f.errorLocation || basename(f.errorLocation.file) !== basename(f.test.file)) return undefined;
  const snip = snippetLines(f.message);
  const steps: string[] = [`Run the test "${f.test.titlePath.join(" > ")}" (${f.test.file}:${f.test.line}). Last statements before the failure:`];
  let failedIndex: number | undefined;
  for (const [n, text] of [...snip].sort((a, b) => a[0] - b[0])) {
    if (n > f.errorLocation.line) break;
    const t = text.trim();
    if (!STATEMENT.test(t) && n !== f.errorLocation.line) continue;
    steps.push(`\`${t.replace(/;$/, "")}\` (line ${n})`);
    if (n === f.errorLocation.line) failedIndex = steps.length - 1;
  }
  return steps.length > 1 ? { source: "error snippet", steps, failedIndex } : undefined;
}
