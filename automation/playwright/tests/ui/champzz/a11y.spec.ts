import { test, expect } from '@playwright/test';
import { scanA11y, blocking } from '../../../utils/a11y';

/**
 * Automated accessibility scan (axe-core, WCAG 2.1 A and AA rules) of Champzz public pages.
 * Gate: no "serious" or "critical" violations. Moderate and minor ones are reported but do not fail the test.
 * Automated rules catch only part of WCAG; keyboard and screen-reader checks stay manual.
 */
const publicPages = ['/', '/login', '/signup', '/pricing', '/clubs', '/features', '/safety', '/privacy', '/terms'];
// Pages with open violations logged as CHZ-A11Y-001 (products/champzz/05-defects.md). Marked as known failures so the
// suite stays green while the defect is open, and flags the moment a page is fixed (then remove it from this list).
const knownDefectPages = new Set(['/', '/clubs', '/safety']);

for (const path of publicPages) {
  test(`A11Y: ${path} has no serious or critical WCAG 2.1 AA violations`, { tag: ['@a11y', '@regression'] }, async ({ page }, testInfo) => {
    test.fail(knownDefectPages.has(path), 'Known defect CHZ-A11Y-001');
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const summary = await scanA11y(page, testInfo);
    for (const v of summary.violations) testInfo.annotations.push({ type: `axe-${v.impact}`, description: `${v.id} (${v.nodes} nodes): ${v.help}` });
    expect(blocking(summary), JSON.stringify(blocking(summary), null, 2)).toEqual([]);
  });
}

test('A11Y: login form fields have accessible names and the error is announced', { tag: ['@a11y', '@regression'] }, async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('textbox', { name: 'Username or email' })).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  await page.getByLabel('Username or email').fill('nobody-exists@example.com');
  await page.getByLabel('Password', { exact: true }).fill('WrongPassword123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const message = page.getByText('That username/email and password do not match.');
  await expect(message).toBeVisible();
  // Screen readers announce dynamic errors only from a live region (role=alert/status or aria-live).
  const live = await message.evaluate((el) => !!el.closest('[role="alert"],[role="status"],[aria-live]'));
  expect(live, 'error message is inside a live region').toBe(true);
});
