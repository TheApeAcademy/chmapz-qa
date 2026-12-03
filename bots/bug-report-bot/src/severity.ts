import { differsOnlyInCase, textSimilarity, type DefectGroup, type Failure } from "./analyze.ts";

export const SEVERITIES = ["Low", "Medium", "High", "Critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

/**
 * A rule matches when every condition it states is true (AND).
 * Across rules the highest matching severity wins, so adding a rule can never
 * lower the rating another rule gave: under-rating a safety bug costs more than
 * over-rating a cosmetic one.
 */
export interface SeverityRule {
  id: string;
  severity: Severity;
  reason: string;
  /** Any of these Playwright tags (e.g. "@security") on the test. */
  tags?: string[];
  /** Regex (case-insensitive) on the describe path + test title. */
  title?: string;
  /** Regex (case-insensitive) on the spec file path. */
  file?: string;
  /** Regex (case-insensitive) on the error text. */
  error?: string;
  /** Expected and received text differ only in letter case. */
  caseOnlyTextDifference?: boolean;
}

export interface RuleSet {
  default: Severity;
  defaultReason?: string;
  rules: SeverityRule[];
}

export interface SeverityDecision {
  severity: Severity;
  matched: SeverityRule[];
  reasons: string[];
}

export function ruleMatches(rule: SeverityRule, f: Failure): boolean {
  let any = false;
  if (rule.tags) {
    any = true;
    const tags = new Set([...f.test.tags, ...f.test.annotations.filter((a) => a.type === "tag").map((a) => a.description ?? "")].map((t) => t.toLowerCase()));
    if (!rule.tags.some((t) => tags.has(t.toLowerCase()))) return false;
  }
  if (rule.title) {
    any = true;
    if (!new RegExp(rule.title, "i").test(f.test.titlePath.join(" > "))) return false;
  }
  if (rule.file) {
    any = true;
    if (!new RegExp(rule.file, "i").test(f.test.file)) return false;
  }
  if (rule.error) {
    any = true;
    if (!new RegExp(rule.error, "i").test(f.message)) return false;
  }
  if (rule.caseOnlyTextDifference) {
    any = true;
    if (!differsOnlyInCase(unquote(f.expected), unquote(f.received))) return false;
  }
  return any; // a rule with no conditions never matches
}

function unquote(s?: string): string | undefined {
  return s?.replace(/^"(.*)"$/, "$1");
}

export function rank(s: Severity): number {
  return SEVERITIES.indexOf(s);
}

export function decideSeverity(group: DefectGroup, rules: RuleSet): SeverityDecision {
  const matched: SeverityRule[] = [];
  for (const rule of rules.rules) {
    if (group.failures.some((f) => ruleMatches(rule, f)) && !matched.includes(rule)) matched.push(rule);
  }
  if (matched.length === 0) {
    return { severity: rules.default, matched, reasons: [rules.defaultReason ?? `No rule matched; default severity ${rules.default}.`] };
  }
  const severity = matched.reduce<Severity>((acc, r) => (rank(r.severity) > rank(acc) ? r.severity : acc), matched[0].severity);
  return { severity, matched, reasons: matched.map((r) => `${r.severity} (${r.id}): ${r.reason}`) };
}

export function validateRuleSet(raw: unknown): RuleSet {
  const r = raw as RuleSet;
  if (!r || typeof r !== "object" || !Array.isArray(r.rules)) throw new Error("Rules file must be an object with a 'rules' array.");
  if (!SEVERITIES.includes(r.default)) throw new Error(`'default' must be one of ${SEVERITIES.join(", ")}.`);
  for (const rule of r.rules) {
    if (!rule.id) throw new Error("Every rule needs an 'id'.");
    if (!SEVERITIES.includes(rule.severity)) throw new Error(`Rule ${rule.id}: severity must be one of ${SEVERITIES.join(", ")}.`);
    for (const key of ["title", "file", "error"] as const) {
      if (rule[key] !== undefined) new RegExp(rule[key]!); // throws on a bad pattern
    }
  }
  return r;
}

/** A plain-language hint for the person triaging. Hints never change severity. */
export interface TriageHint {
  id: string;
  likelyType: "Test" | "Environment" | "Product" | "Unknown";
  text: string;
}

export function triageHints(f: Failure): TriageHint[] {
  const hints: TriageHint[] = [];
  const m = f.message;
  if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|net::ERR_|socket hang up|fetch failed/i.test(m)) {
    hints.push({ id: "network", likelyType: "Environment", text: "A network call failed. Check that the app and every service it depends on (database, stand-ins, third-party APIs) are running and reachable." });
  }
  if (f.kind === "strict-mode") {
    hints.push({ id: "ambiguous-locator", likelyType: "Test", text: `The locator ${f.locator} matches more than one element. This usually follows a UI change (a new field, or the same text shown twice). If the change was intended, make the locator exact; if not, it is a product defect.` });
  }
  if (f.kind === "timeout") {
    hints.push({ id: "timeout-waiting", likelyType: "Unknown", text: `The test ran out of time${f.waitingFor ? ` waiting for ${f.waitingFor}` : ""}. Check whether that element still exists on the page the test is on, before raising timeouts.` });
  }
  if (f.matcher === "toHaveURL") {
    hints.push({ id: "navigation", likelyType: "Unknown", text: "Navigation ended on a different URL than expected. Check the redirect rules for this flow. If the destination differs between runs, treat it as flaky and measure it over repeated runs (--repeat-each)." });
  }
  if (differsOnlyInCase(stripQuotes(f.expected), stripQuotes(f.received))) {
    hints.push({ id: "case-only", likelyType: "Test", text: "Expected and actual text differ only in letter case. Confirm whether the copy or design changed on purpose." });
  } else if ((f.matcher === "toHaveText" || f.matcher === "toContainText" || f.matcher === "toBe") && textSimilarity(f.expected, f.received) >= 0.5) {
    hints.push({ id: "wording", likelyType: "Test", text: "Expected and actual text are close. Possible wording change: confirm the new text with the product owner before changing the test." });
  }
  if (/^"?\d+"?$/.test(f.expected ?? "") && /^"?\d+"?$/.test(f.received ?? "")) {
    hints.push({ id: "count", likelyType: "Unknown", text: "A count differs. Check whether default or seed data changed, or whether the data depends on the date." });
  }
  if (f.received === '""' || f.received === "element(s) not found" || /unexpected value "null"/.test(m)) {
    hints.push({ id: "missing-content", likelyType: "Unknown", text: "The element or value is missing or empty. Possible causes: data not created, feature switched off, attribute moved, or a dependency (API, stand-in) not configured. Check server logs." });
  }
  return hints;
}

function stripQuotes(s?: string): string | undefined {
  return s?.replace(/^"(.*)"$/, "$1");
}
