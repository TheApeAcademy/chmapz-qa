#!/usr/bin/env node
/**
 * Pulls the axe-results.json attachments out of a Playwright JSON report and prints
 * every violation with impact, rule, node count and the first CSS targets.
 * Usage: node utils/extract-axe.cjs reports/results.json
 */
const fs = require('fs');
const path = require('path');

const reportFile = process.argv[2];
const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
const out = [];

(function walk(suite) {
  for (const s of suite.suites || []) walk(s);
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      for (const r of t.results) {
        const a = (r.attachments || []).find((x) => x.name === 'axe-results.json');
        if (!a) continue;
        const raw = a.body ? Buffer.from(a.body, 'base64').toString() : fs.readFileSync(path.resolve(path.dirname(reportFile), a.path), 'utf8');
        const axe = JSON.parse(raw);
        out.push({
          url: axe.url,
          axeVersion: axe.testEngine.version,
          passes: axe.passes.length,
          violations: axe.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
            help: v.help,
            targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
            sample: v.nodes[0] && v.nodes[0].failureSummary ? v.nodes[0].failureSummary.split('\n').slice(0, 3).join(' ') : '',
          })),
        });
      }
    }
  }
})({ suites: report.suites });

console.log(JSON.stringify(out.sort((a, b) => a.url.localeCompare(b.url)), null, 2));
