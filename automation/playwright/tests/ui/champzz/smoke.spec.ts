import { test, expect } from '@playwright/test';

// 1. Every public page should load without errors
const publicPages = ['/', '/login', '/signup', '/features', '/safety', '/pricing', '/privacy', '/terms'];

for (const path of publicPages) {
  test(`public page loads: ${path}`, { tag: '@smoke' }, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBeLessThan(400);
  });
}

// 2. The login form exists
test('login page shows the sign-in form', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByLabel('Username or email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
});

// 3. A fake user must be rejected
test('login rejects invalid credentials', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username or email').fill('nobody-exists@example.com');
  await page.getByLabel('Password').fill('WrongPassword123!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/login/);
});
