#!/usr/bin/env node
/**
 * Summarises a Playwright JSON report: counts per project and outcome, known-defect tests,
 * and selected annotations (login timings, axe violations).
 * Usage: node utils/summarize-report.cjs reports/results.json [projectFilter]
 */
const fs = require('fs');

const [file, filter] = process.argv.slice(2);
const report = JSON.parse(fs.readFileSync(file, 'utf8'));

const rows = [];
(function walk(suite, titles) {
  for (const s of suite.suites || []) walk(s, [...titles, s.title]);
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      const last = t.results[t.results.length - 1] || {};
      rows.push({ project: t.projectName, title: [...titles.slice(1), spec.title].join(' > '), outcome: t.status, status: last.status, expected: t.expectedStatus, annotations: t.annotations, error: last.error && last.error.message });
    }
  }
})({ suites: report.suites }, []);

const selected = rows.filter((r) => !filter || r.project.includes(filter));
const byProject = {};
for (const r of selected) {
  const p = (byProject[r.project] ||= { total: 0, passed: 0, 'expected-failure (known defect)': 0, failed: 0, flaky: 0, skipped: 0 });
  p.total++;
  if (r.outcome === 'skipped') p.skipped++;
  else if (r.outcome === 'flaky') p.flaky++;
  else if (r.outcome === 'unexpected') p.failed++;
  else if (r.expected === 'failed') p['expected-failure (known defect)']++;
  else p.passed++;
}

console.log(`Report: ${file}`);
console.log(`Started: ${report.stats.startTime}  Duration: ${(report.stats.duration / 1000).toFixed(1)} s`);
console.log(`Totals (Playwright stats): expected=${report.stats.expected} unexpected=${report.stats.unexpected} flaky=${report.stats.flaky} skipped=${report.stats.skipped}`);
console.log('\nPer project:');
console.table(byProject);

const known = selected.filter((r) => r.expected === 'failed');
if (known.length) {
  console.log('\nKnown-defect tests (marked test.fail; failing as expected):');
  for (const r of known) console.log(`  [${r.project}] ${(r.annotations.find((a) => a.type === 'defect')?.description ?? r.annotations.find((a) => a.type === 'fail')?.description ?? '').replace('Known defect ', '')}  ${r.title}  -> ${r.outcome === 'expected' ? 'still failing (defect present)' : 'PASSED UNEXPECTEDLY (defect gone?)'}`);
}

const failed = selected.filter((r) => r.outcome === 'unexpected');
if (failed.length) {
  console.log('\nUnexpected failures:');
  for (const r of failed) console.log(`  [${r.project}] ${r.title}\n      ${(r.error || '').replace(/\x1b\[[0-9;]*m/g, '').split('\n')[0]}`);
}

const notes = selected.flatMap((r) => r.annotations.filter((a) => /^(login-ms|axe-|observed-status|stored-as|browser-alert|content-type)/.test(a.type)).map((a) => `  [${r.project}] ${r.title}: ${a.type} = ${a.description}`));
if (notes.length) {
  console.log('\nRecorded observations:');
  console.log(notes.join('\n'));
}
