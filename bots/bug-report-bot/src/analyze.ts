import { createHash } from "node:crypto";
import { basename } from "node:path";
import { stripAnsi, type FlatTest, type PwLocation, type PwResult } from "./playwright.ts";

/** What one failed attempt tells us, pulled out of Playwright's error text. */
export interface Failure {
  test: FlatTest;
  result: PwResult;
  /** Full error text, ANSI colour codes removed. */
  message: string;
  /** First line of the error, e.g. "Error: expect(page).toHaveURL(expected) failed". */
  headline: string;
  kind: "assertion" | "strict-mode" | "timeout" | "error";
  matcher?: string;
  expected?: string;
  received?: string;
  locator?: string;
  waitingFor?: string;
  /** Where the error was raised (may be a helper file). */
  errorLocation?: PwLocation;
  /** The line in the spec file that led to the error (from the stack when the error is in a helper). */
  specLine?: number;
  signature: string;
  signatureHash: string;
}

const EXPECTED_RE = /^\s*Expected(?: pattern| substring| string| value)?:\s*(.*)$/m;
const RECEIVED_RE = /^\s*Received(?: string| value)?:\s*(.*)$/m;
const LOCATOR_RE = /^\s*Locator:\s*(.*)$/m;
const WAITING_RE = /waiting for (.+)$/m;
const MATCHER_RE = /expect\((?:page|locator|received|response|value)\)\.(?:not\.)?(\w+)/;
const STRICT_RE = /strict mode violation: (.+?) resolved to (\d+) elements/;
const TIMEOUT_RE = /Test timeout of (\d+)ms exceeded/;

/** The attempt to report on: the last failed one. */
export function failingResult(test: FlatTest): PwResult | undefined {
  const failed = test.results.filter((r) => r.status === "failed" || r.status === "timedOut" || r.status === "interrupted");
  return failed[failed.length - 1];
}

export function extractFailure(test: FlatTest, result: PwResult): Failure {
  const errors = result.errors?.length ? result.errors : result.error ? [result.error] : [];
  const messages = errors.map((e) => stripAnsi(e.message ?? e.value ?? ""));
  const message = messages.join("\n\n").trim() || "(no error message in report)";
  const headline = message.split("\n")[0].trim();

  const f: Failure = {
    test,
    result,
    message,
    headline,
    kind: "error",
    signature: "",
    signatureHash: "",
  };

  const timeout = TIMEOUT_RE.exec(message);
  const strict = STRICT_RE.exec(message);
  const matcher = MATCHER_RE.exec(headline); // only the headline: the code frame may quote other matchers
  if (strict) {
    f.kind = "strict-mode";
    f.locator = strict[1];
    f.expected = `${strict[1]} resolves to exactly 1 element`;
    f.received = `${strict[1]} resolved to ${strict[2]} elements`;
  } else if (timeout) {
    f.kind = "timeout";
  } else if (matcher) {
    f.kind = "assertion";
  }
  if (matcher) f.matcher = matcher[1];
  const exp = EXPECTED_RE.exec(message);
  const rec = RECEIVED_RE.exec(message);
  if (exp && !strict) f.expected = exp[1].trim();
  if (rec && !strict) f.received = rec[1].trim();
  if (!f.received && /element\(s\) not found/.test(message)) f.received = "element(s) not found";
  const loc = LOCATOR_RE.exec(message);
  if (loc) f.locator = loc[1].trim();
  const waiting = WAITING_RE.exec(message);
  if (waiting) f.waitingFor = waiting[1].trim();
  if (f.kind === "timeout") {
    f.expected = `Test finishes within ${timeout![1]} ms`;
    f.received = `Timed out after ${timeout![1]} ms` + (f.waitingFor ? ` while waiting for ${f.waitingFor}` : "");
  }

  f.errorLocation = result.errorLocation ?? errors.find((e) => e.location)?.location;
  const locLine = f.errorLocation && sameFile(f.errorLocation.file, test.file) && f.errorLocation.line > test.line ? f.errorLocation.line : undefined;
  f.specLine = locLine ?? specLineFromStack(message, test.file, test.line);

  f.signature = signatureOf(f);
  f.signatureHash = createHash("sha1").update(f.signature).digest("hex").slice(0, 8);
  return f;
}

function sameFile(a: string, b: string): boolean {
  return basename(a) === basename(b);
}

/**
 * Finds "<specfile>:LINE:COL" in a stack trace and returns the first line that is
 * inside the test body (after the test's own first line), skipping helper
 * functions defined higher up in the same file.
 */
export function specLineFromStack(message: string, specFile: string, testLine = 0): number | undefined {
  const name = basename(specFile).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const m of message.matchAll(new RegExp(`${name}:(\\d+):\\d+`, "g"))) {
    const line = Number(m[1]);
    if (line > testLine) return line;
  }
  return undefined;
}

/**
 * Replaces values that change from run to run (ids, ports, e-mails, timestamps)
 * so that the same bug produces the same signature in every test that hits it.
 */
export function normalize(s: string): string {
  return s
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "<uuid>")
    .replace(/\b\d{4}-\d{2}-\d{2}T[\d:.]+Z?\b/g, "<time>")
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "<email>")
    .replace(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{6,}\b/gi, "<id>")
    .replace(/\b(localhost|127\.0\.0\.1|[\w-]+(\.[\w-]+)+):\d{2,5}\b/g, "<host>")
    .replace(/\b\d{5,}\b/g, "<n>")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The signature is built from what went wrong, not from where: the headline,
 * expected and received values, the locator and what the test was waiting for.
 * Two tests that fail on the same broken redirect therefore group together even
 * though their assertions sit in different files.
 */
export function signatureOf(f: Pick<Failure, "headline" | "kind" | "expected" | "received" | "locator" | "waitingFor">): string {
  const parts = [f.kind, f.headline.replace(/:.*strict mode violation.*/, ": strict mode violation")];
  if (f.expected) parts.push(`expected=${f.expected}`);
  if (f.received) parts.push(`received=${f.received}`);
  if (f.locator) parts.push(`locator=${f.locator}`);
  if (f.waitingFor) parts.push(`waiting=${f.waitingFor}`);
  return normalize(parts.join(" | "));
}

export interface DefectGroup {
  signature: string;
  signatureHash: string;
  failures: Failure[];
}

/** Groups failures by signature, in the order each signature was first seen. */
export function groupFailures(failures: Failure[]): DefectGroup[] {
  const map = new Map<string, DefectGroup>();
  for (const f of failures) {
    const g = map.get(f.signature);
    if (g) g.failures.push(f);
    else map.set(f.signature, { signature: f.signature, signatureHash: f.signatureHash, failures: [f] });
  }
  return [...map.values()];
}

/** Collects failures from flattened tests. Flaky tests (failed then passed on retry) are opt-in. */
export function collectFailures(tests: FlatTest[], includeFlaky = false): Failure[] {
  const out: Failure[] = [];
  for (const t of tests) {
    if (t.status !== "unexpected" && !(includeFlaky && t.status === "flaky")) continue;
    const r = failingResult(t);
    if (r) out.push(extractFailure(t, r));
  }
  return out;
}

/** True when two strings are the same apart from letter case (a cosmetic difference). */
export function differsOnlyInCase(a?: string, b?: string): boolean {
  if (a === undefined || b === undefined) return false;
  return a !== b && a.toLowerCase() === b.toLowerCase();
}

/** Word-level similarity (Jaccard) between expected and received text, 0..1. */
export function textSimilarity(a?: string, b?: string): number {
  if (!a || !b) return 0;
  const words = (s: string) => new Set(s.toLowerCase().replace(/["'.,!?/]/g, " ").split(/\s+/).filter(Boolean));
  const A = words(a);
  const B = words(b);
  const inter = [...A].filter((w) => B.has(w)).length;
  const union = new Set([...A, ...B]).size;
  return union === 0 ? 0 : inter / union;
}
