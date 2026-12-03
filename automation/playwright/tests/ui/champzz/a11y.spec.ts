import { test, expect } from '@playwright/test';
import { scanA11y, blocking } from '../../../utils/a11y';

/**
 * Automated accessibility scan (axe-core, WCAG 2.1 A and AA rules) of Champzz public pages.
 * Gate: no "serious" or "critical" violations. Moderate and minor ones are reported but do not fail the test.
 * Automated rules catch only part of WCAG; keyboard and screen-reader checks stay manual.
 */
const publicPages = ['/', '/login', '/signup', '/pricing', '/clubs', '/features', '/safety', '/privacy', '/terms'];

for (const path of publicPages) {
  test(`A11Y: ${path} has no serious or critical WCAG 2.1 AA violations`, { tag: ['@a11y', '@regression'] }, async ({ page }, testInfo) => {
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
