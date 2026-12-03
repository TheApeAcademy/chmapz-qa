import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';
import { users, type SauceUser } from '../data/saucedemo';
import { LoginPage } from '../pages/saucedemo/LoginPage';
import { InventoryPage } from '../pages/saucedemo/InventoryPage';
import { ProductPage } from '../pages/saucedemo/ProductPage';
import { CartPage } from '../pages/saucedemo/CartPage';
import { CheckoutInfoPage, CheckoutOverviewPage, CheckoutCompletePage } from '../pages/saucedemo/CheckoutPages';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

type Options = {
  /** Which demo user `loggedIn` signs in as. Override per file or describe with test.use({ sauceUser: ... }). */
  sauceUser: SauceUser;
};

type Session = {
  /** Signs in as `sauceUser` and returns the inventory page. Tests that use it start on /inventory.html. */
  loggedIn: InventoryPage;
};

export const test = base.extend<Pages & Options & Session>({
  sauceUser: [users.standard, { option: true }],

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loggedIn: async ({ page, loginPage, inventoryPage, sauceUser }, use) => {
    // Browser alerts (error_user raises one when sorting) must not block the test; record them instead.
    page.on('dialog', async (dialog) => {
      test.info().annotations.push({ type: 'browser-alert', description: dialog.message() });
      await dialog.accept();
    });
    await loginPage.goto();
    await loginPage.login(sauceUser, env.saucedemoPassword);
    await expect(page).toHaveURL(/inventory\.html/);
    await use(inventoryPage);
  },
});

export { expect };
