import { test, expect } from '../fixtures/fixtures';
import type { Page } from '@playwright/test';

// TODO: replace with the real error text once you have seen it
const ERROR_TEXT = /invalid|incorrect|wrong|not found|failed|try again/i;

async function submitLogin(page: Page, user: string, pass: string) {
  await page.goto('/login');
  await page.getByLabel('Username or email').fill(user);
  await page.getByLabel('Password').fill(pass);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText(ERROR_TEXT).first()).toBeVisible();
}

test('TC-002: unknown user is rejected with an error', async ({ page }) => {
  await submitLogin(page, 'nobody-exists@example.com', 'WrongPassword123!');
  await expect(page).toHaveURL(/login/);
});

test('TC-003: wrong password shows the same message as an unknown user', async ({ page }) => {
  await submitLogin(page, 'nobody-exists@example.com', 'WrongPassword123!');
  const unknownUserText = await page.locator('form').innerText();

  await submitLogin(page, process.env.LEADER_USER!, 'WrongPassword123!');
  const wrongPasswordText = await page.locator('form').innerText();

  expect(wrongPasswordText).toBe(unknownUserText);
});

// TODO: replace with real protected URLs from the [role] landed on: logs
const PROTECTED_PATHS = ['/dashboard'];

for (const path of PROTECTED_PATHS) {
  test(`TC-006: signed-out user is redirected from ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/login/);
  });
}
