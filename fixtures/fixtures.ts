import { test as base } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';

type RoleFixtures = {
  leaderPage: Page;
  teacherPage: Page;
  parentPage: Page;
};

async function pageAs(browser: Browser, baseURL: string | undefined, role: string) {
  const context = await browser.newContext({
    baseURL,
    storageState: `playwright/.auth/${role}.json`,
  });
  return { context, page: await context.newPage() };
}

export const test = base.extend<RoleFixtures>({
  leaderPage: async ({ browser, baseURL }, use) => {
    const { context, page } = await pageAs(browser, baseURL, 'leader');
    await use(page);
    await context.close();
  },
  teacherPage: async ({ browser, baseURL }, use) => {
    const { context, page } = await pageAs(browser, baseURL, 'teacher');
    await use(page);
    await context.close();
  },
  parentPage: async ({ browser, baseURL }, use) => {
    const { context, page } = await pageAs(browser, baseURL, 'parent');
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
