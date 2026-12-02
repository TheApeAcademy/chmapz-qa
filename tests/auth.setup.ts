import { test as setup, expect } from '@playwright/test';

const roles = ['leader', 'teacher', 'parent'] as const;

for (const role of roles) {
  setup(`TC-001: log in as ${role} and save the session`, async ({ page }) => {
    const user = process.env[`${role.toUpperCase()}_USER`];
    const pass = process.env[`${role.toUpperCase()}_PASS`];
    if (!user || !pass) throw new Error(`Missing ${role.toUpperCase()}_USER / _PASS in .env`);

    await page.goto('/login');
    await page.getByLabel('Username or email').fill(user);
    await page.getByLabel('Password').fill(pass);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).not.toHaveURL(/\/login/);
    console.log(`[${role}] landed on: ${page.url()}`);
    await page.context().storageState({ path: `playwright/.auth/${role}.json` });
  });
}
