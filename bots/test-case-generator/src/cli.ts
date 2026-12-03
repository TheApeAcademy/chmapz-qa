#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { generate, TECHNIQUES } from "./generate.ts";
import { renderCsv, renderMarkdown, renderPlaywright } from "./output.ts";
import { parseSpec } from "./spec.ts";

const HELP = `test-case-generator: derive test cases from a feature spec (YAML or JSON).

Usage:
  node src/cli.ts <spec.yaml> [options]

Options:
  --out <dir>        Output folder (default: ./test-cases)
  --playwright       Also write <name>.spec.ts with one test.fixme per case
  -h, --help         Show this help

Writes <name>.md (tables per technique) and <name>.csv. Exit code 2 on an invalid spec.`;

export function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      out: { type: "string", default: "test-cases" },
      playwright: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(HELP);
    return values.help ? 0 : 2;
  }
  const path = resolve(positionals[0]);
  if (!existsSync(path)) {
    console.error(`Spec not found: ${path}`);
    return 2;
  }
  let spec;
  try {
    spec = parseSpec(readFileSync(path, "utf8"));
  } catch (e) {
    console.error((e as Error).message);
    return 2;
  }
  const g = generate(spec);
  const out = resolve(values.out!);
  mkdirSync(out, { recursive: true });
  const name = basename(path, extname(path));
  writeFileSync(join(out, `${name}.md`), renderMarkdown(g));
  writeFileSync(join(out, `${name}.csv`), renderCsv(g));
  if (values.playwright) writeFileSync(join(out, `${name}.spec.ts`), renderPlaywright(g));

  const counts = TECHNIQUES.map((t) => `${t} ${g.cases.filter((c) => c.technique === t).length}`).join(", ");
  const questions = g.cases.filter((c) => c.valid === null).length;
  console.log(`${spec.feature}: ${g.cases.length} cases (${counts}); ${questions} questions for the owner -> ${relative(process.cwd(), out) || "."}`);
  for (const p of g.pairwise) console.log(`  pairwise "${p.spec.name}": ${p.rows.length} rows instead of ${p.full}`);
  for (const d of g.decisions) {
    const gaps = d.rows.filter((r) => r.status === "gap").length;
    const conflicts = d.rows.filter((r) => r.status === "conflict").length;
    console.log(`  decision table "${d.table.name}": ${d.rows.length} combinations, ${gaps} gaps, ${conflicts} conflicts, ${d.unreachable.length} unreachable rules`);
  }
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
