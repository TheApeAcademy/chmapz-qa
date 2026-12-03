import { test as setup, expect } from '@playwright/test';
import { ChampzzLoginPage } from '../../../pages/champzz/LoginPage';

const roles = ['leader', 'teacher', 'parent'] as const;

for (const role of roles) {
  setup(`TC-001: log in as ${role} and save the session`, async ({ page }) => {
    const user = process.env[`${role.toUpperCase()}_USER`];
    const pass = process.env[`${role.toUpperCase()}_PASS`];
    // Without role credentials in .env the session is not created; specs that need it skip themselves.
    setup.skip(!user || !pass, `${role.toUpperCase()}_USER / _PASS not set in .env`);

    const login = new ChampzzLoginPage(page);
    await login.goto();
    await login.login(user!, pass!);

    await expect(page).not.toHaveURL(/\/login/);
    console.log(`[${role}] landed on: ${page.url()}`);
    await page.context().storageState({ path: `playwright/.auth/${role}.json` });
  });
}
