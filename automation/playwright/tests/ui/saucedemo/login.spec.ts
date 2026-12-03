import { test, expect } from '../../../fixtures/saucedemo';
import { env } from '../../../config/env';
import { activeUsers, messages, users } from '../../../data/saucedemo';

test.describe('SauceDemo login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('SD-TC-001 standard_user signs in and lands on Products', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard, env.saucedemoPassword);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  for (const user of activeUsers.filter((u) => u !== users.standard)) {
    test(`SD-TC-002 ${user} can sign in`, { tag: '@regression' }, async ({ page, loginPage }) => {
      const started = Date.now();
      await loginPage.login(user, env.saucedemoPassword);
      await expect(page).toHaveURL(/inventory\.html/, { timeout: 15_000 });
      // Recorded, not asserted: the time is shown in the report so slow-login behaviour is visible.
      test.info().annotations.push({ type: 'login-ms', description: String(Date.now() - started) });
    });
  }

  test('SD-TC-003 locked_out_user is refused with a clear message', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage }) => {
    await loginPage.login(users.lockedOut, env.saucedemoPassword);
    await expect(loginPage.error).toHaveText(messages.lockedOut);
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('SD-TC-004 wrong password is refused', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(users.standard, 'wrong_password');
    await expect(loginPage.error).toHaveText(messages.badCredentials);
  });

  test('SD-TC-005 unknown user is refused with the same message as a wrong password', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login('no_such_user', env.saucedemoPassword);
    await expect(loginPage.error).toHaveText(messages.badCredentials);
  });

  test('SD-TC-006 empty username is rejected', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login('', env.saucedemoPassword);
    await expect(loginPage.error).toHaveText(messages.usernameRequired);
  });

  test('SD-TC-007 empty password is rejected', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(users.standard, '');
    await expect(loginPage.error).toHaveText(messages.passwordRequired);
  });

  test('SD-TC-008 inventory cannot be opened without signing in', { tag: '@regression' }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(loginPage.error).toContainText('when you are logged in');
  });

  test('SD-TC-009 the login page lists every demo user it accepts', { tag: '@regression' }, async ({ loginPage }) => {
    for (const user of Object.values(users)) await expect(loginPage.acceptedUsernames).toContainText(user);
  });
});

test.describe('SauceDemo logout and session', () => {
  test('SD-TC-010 logout returns to login and protects the inventory', { tag: ['@smoke', '@regression'] }, async ({ page, loggedIn, loginPage }) => {
    await loggedIn.header.logout();
    await expect(loginPage.submit).toBeVisible();
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('when you are logged in');
  });

  test('SD-TC-011 Reset App State empties the cart', { tag: '@regression' }, async ({ page, loggedIn }) => {
    await loggedIn.add('Sauce Labs Backpack');
    await loggedIn.add('Sauce Labs Onesie');
    await expect(loggedIn.header.cartBadge).toHaveText('2');
    await loggedIn.header.resetAppState();
    await expect(loggedIn.header.cartBadge).toBeHidden();
    await page.reload();
    await expect(loggedIn.header.cartBadge).toBeHidden();
  });

  test('SD-TC-012 Reset App State also resets the product buttons without a reload', { tag: '@regression' }, async ({ loggedIn }) => {
    test.fail(true, 'Known defect SD-016');
    await loggedIn.add('Sauce Labs Backpack');
    await loggedIn.header.resetAppState();
    await expect(loggedIn.header.cartBadge).toBeHidden();
    await expect(loggedIn.addButtons).toHaveCount(6);
  });
});
