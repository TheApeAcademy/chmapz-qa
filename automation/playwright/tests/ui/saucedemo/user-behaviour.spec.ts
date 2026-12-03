/**
 * The same functional checks run for every demo user that can log in.
 * standard_user is the control: every check must pass for it.
 * Where a check fails for another user, the failure is a logged defect (practice/saucedemo/defects.md)
 * and is marked with test.fail() so the suite stays green while the defect exists
 * and turns red if the defect ever disappears (Playwright reports "expected to fail, but passed").
 */
import { test, expect } from '../../../fixtures/saucedemo';
import { activeUsers, catalogue, customer, messages, type SauceUser } from '../../../data/saucedemo';
import type { InventoryPage } from '../../../pages/saucedemo/InventoryPage';
import type { Fixtures } from './user-behaviour.types';

type Check = {
  id: string;
  title: string;
  run: (f: Fixtures) => Promise<void>;
};

const checks: Check[] = [
  {
    id: 'images',
    title: 'product images are the real product images',
    run: async ({ loggedIn }) => {
      const sources = await loggedIn.imageSources();
      expect(sources.filter((s) => s.includes('sl-404')), 'placeholder images').toEqual([]);
      expect(new Set(sources).size).toBe(catalogue.length);
    },
  },
  {
    id: 'prices',
    title: 'inventory prices match the catalogue',
    run: async ({ loggedIn }) => {
      expect(await loggedIn.prices()).toEqual(catalogue.map((p) => p.price));
    },
  },
  {
    id: 'sort-name',
    title: 'sort Name (Z to A) reorders the list',
    run: async ({ loggedIn }) => {
      await loggedIn.sortBy('za');
      expect(await loggedIn.names()).toEqual(catalogue.map((p) => p.name).sort().reverse());
    },
  },
  {
    id: 'sort-price',
    title: 'sort Price (low to high) reorders the list',
    run: async ({ loggedIn }) => {
      await loggedIn.sortBy('lohi');
      const prices = await loggedIn.prices();
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      expect(prices).toEqual(catalogue.map((p) => p.price).sort((a, b) => a - b));
    },
  },
  {
    id: 'add-all',
    title: 'every Add to cart button adds its product',
    run: async ({ loggedIn }) => {
      await loggedIn.addAll();
      await expect(loggedIn.header.cartBadge).toHaveText(String(catalogue.length));
    },
  },
  {
    id: 'remove',
    title: 'Remove on the inventory removes the product',
    run: async ({ loggedIn }) => {
      await loggedIn.add('Sauce Labs Backpack');
      await expect(loggedIn.header.cartBadge).toHaveText('1');
      await loggedIn.remove('Sauce Labs Backpack');
      await expect(loggedIn.header.cartBadge).toBeHidden();
    },
  },
  {
    id: 'product-link',
    title: 'clicking a product opens that product',
    run: async ({ loggedIn, productPage }) => {
      await loggedIn.openProduct('Sauce Labs Backpack');
      await expect(productPage.name).toHaveText('Sauce Labs Backpack');
    },
  },
  {
    id: 'checkout-fields',
    title: 'checkout form keeps what the customer typed',
    run: async ({ loggedIn, cartPage, checkoutInfoPage }) => {
      await goToCheckout(loggedIn, cartPage);
      await checkoutInfoPage.fill(customer);
      await expect(checkoutInfoPage.firstName).toHaveValue(customer.firstName);
      await expect(checkoutInfoPage.lastName).toHaveValue(customer.lastName);
      await expect(checkoutInfoPage.postalCode).toHaveValue(customer.postalCode);
    },
  },
  {
    id: 'checkout-required',
    title: 'checkout refuses to continue without a last name',
    run: async ({ page, loggedIn, cartPage, checkoutInfoPage }) => {
      await goToCheckout(loggedIn, cartPage);
      await checkoutInfoPage.submit({ ...customer, lastName: '' });
      await expect(checkoutInfoPage.error).toHaveText(messages.lastNameRequired);
      await expect(page).toHaveURL(/checkout-step-one/);
    },
  },
  {
    id: 'finish',
    title: 'an order can be completed end to end',
    run: async ({ page, loggedIn, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
      await goToCheckout(loggedIn, cartPage);
      await checkoutInfoPage.submit(customer);
      await expect(page).toHaveURL(/checkout-step-two/);
      await checkoutOverviewPage.finishButton.click();
      await expect(checkoutCompletePage.header).toHaveText(messages.orderComplete);
    },
  },
];

async function goToCheckout(inventory: InventoryPage, cartPage: Fixtures['cartPage']) {
  await inventory.add('Sauce Labs Backpack');
  await inventory.header.openCart();
  await cartPage.checkout();
}

/**
 * Observed defects: user -> check id -> defect id. Filled from real runs on 2026-12-03.
 * Every entry is written up in practice/saucedemo/defects.md.
 */
const knownDefects: Partial<Record<SauceUser, Record<string, string>>> = {
  problem_user: {
    images: 'SD-001',
    'sort-name': 'SD-002',
    'sort-price': 'SD-002',
    'add-all': 'SD-003',
    remove: 'SD-004',
    'product-link': 'SD-005',
    'checkout-fields': 'SD-006',
    finish: 'SD-006',
  },
  error_user: {
    'sort-name': 'SD-007',
    'sort-price': 'SD-007',
    'add-all': 'SD-008',
    remove: 'SD-009',
    'checkout-fields': 'SD-010',
    'checkout-required': 'SD-010',
    finish: 'SD-011',
  },
  visual_user: {
    images: 'SD-013',
    prices: 'SD-012',
    'sort-price': 'SD-012',
  },
};

for (const user of activeUsers) {
  test.describe(`${user}`, () => {
    test.use({ sauceUser: user });
    for (const check of checks) {
      test(`SD-TC-050 [${check.id}] ${check.title}`, { tag: '@regression' }, async ({
        page,
        loggedIn,
        productPage,
        cartPage,
        checkoutInfoPage,
        checkoutOverviewPage,
        checkoutCompletePage,
      }) => {
        const defect = knownDefects[user]?.[check.id];
        test.fail(!!defect, `Known defect ${defect}`);
        if (defect) test.info().annotations.push({ type: 'defect', description: defect });
        await check.run({ page, loggedIn, productPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage });
      });
    }
  });
}
