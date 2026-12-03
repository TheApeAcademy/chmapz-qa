import type { TestCase } from "./fields.ts";
import type { RoleMatrix } from "./spec.ts";

export interface RoleCell {
  role: string;
  action: string;
  access: "allow" | "deny" | "unknown";
  note?: string;
}

export function parseCell(text: string | undefined): { access: RoleCell["access"]; note?: string } {
  if (!text) return { access: "unknown" };
  const m = /^(allow|deny|unknown)\b\s*(.*)$/.exec(text.trim());
  if (!m) return { access: "unknown", note: text };
  const note = m[2].replace(/^[(:,\-\s]+|\)$/g, "").trim();
  return { access: m[1] as RoleCell["access"], note: note || undefined };
}

export function roleCells(m: RoleMatrix): RoleCell[] {
  const out: RoleCell[] = [];
  for (const role of m.roles) for (const action of m.actions) out.push({ role, action, ...parseCell(m.expect?.[role]?.[action]) });
  return out;
}

/**
 * One case per role and action. Denied cells are P1: a missing check there is
 * a security defect. Unknown cells are questions, not guesses.
 */
export function roleCases(m: RoleMatrix): TestCase[] {
  return roleCells(m).map((c) => ({
    id: "",
    technique: "ROLE" as const,
    area: m.name,
    title: `As ${c.role}: ${c.action}`,
    input: `role=${c.role}`,
    expected:
      (c.access === "allow" ? "Allowed" : c.access === "deny" ? "Denied: control hidden or request refused (e.g. 403/404), nothing changed" : "QUESTION: expected access not specified") +
      (c.note ? ` [${c.note}]` : ""),
    valid: c.access === "unknown" ? null : c.access === "allow",
    priority: c.access === "deny" ? ("P1" as const) : c.access === "unknown" ? ("P1" as const) : ("P2" as const),
  }));
}
