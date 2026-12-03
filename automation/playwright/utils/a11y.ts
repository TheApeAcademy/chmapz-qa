import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export type A11ySummary = {
  url: string;
  violations: { id: string; impact: string | null | undefined; help: string; nodes: number; helpUrl: string }[];
};

/**
 * Runs axe-core against the current page (WCAG 2.1 A/AA rules), attaches the full result
 * to the test report and returns a compact summary.
 */
export async function scanA11y(page: Page, testInfo: TestInfo): Promise<A11ySummary> {
  // Cast: @axe-core/playwright is typed against its own playwright-core copy; the runtime object is the same.
  type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(WCAG_TAGS).analyze();
  await testInfo.attach('axe-results.json', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
  const summary: A11ySummary = {
    url: page.url(),
    violations: results.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, helpUrl: v.helpUrl })),
  };
  await testInfo.attach('axe-summary.json', { body: JSON.stringify(summary, null, 2), contentType: 'application/json' });
  return summary;
}

export const blocking = (s: A11ySummary) => s.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
