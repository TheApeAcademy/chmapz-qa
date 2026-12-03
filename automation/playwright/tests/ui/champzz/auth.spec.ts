import { test, expect } from '../../../fixtures/champzz-roles';
import type { Page } from '@playwright/test';
import { ChampzzLoginPage } from '../../../pages/champzz/LoginPage';

async function submitLogin(page: Page, user: string, pass: string) {
  const login = new ChampzzLoginPage(page);
  await login.goto();
  await login.login(user, pass);
  await expect(login.invalidCredentials).toBeVisible();
}

test('TC-002: unknown user is rejected with an error', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
  await submitLogin(page, 'nobody-exists@example.com', 'WrongPassword123!');
  await expect(page).toHaveURL(/login/);
});

test('TC-003: wrong password shows the same message as an unknown user', { tag: '@regression' }, async ({ page }) => {
  test.skip(!process.env.LEADER_USER, 'LEADER_USER not set in .env');
  await submitLogin(page, 'nobody-exists@example.com', 'WrongPassword123!');
  const unknownUserText = await page.locator('form').innerText();

  await submitLogin(page, process.env.LEADER_USER!, 'WrongPassword123!');
  const wrongPasswordText = await page.locator('form').innerText();

  expect(wrongPasswordText).toBe(unknownUserText);
});

// Protected paths: extend when role sessions confirm the landing URLs.
// 2026-12-03: '/dashboard' was replaced; it returns 404 on live (no such route), so the old check could never pass.
// '/onboarding' is where a newly signed-up account lands; signed out it answers 307 to /login?next=%2Fonboarding.
const PROTECTED_PATHS = ['/onboarding'];

for (const path of PROTECTED_PATHS) {
  test(`TC-006: signed-out user is redirected from ${path}`, { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/login/);
  });
}
