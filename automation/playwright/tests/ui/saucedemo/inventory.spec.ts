import { test, expect } from '../../../fixtures/saucedemo';
import { catalogue } from '../../../data/saucedemo';
import type { SortOption } from '../../../pages/saucedemo/InventoryPage';

const byName = (a: string, b: string) => a.localeCompare(b);

const sortCases: { option: SortOption; label: string; key: 'names' | 'prices'; expected: (string | number)[] }[] = [
  { option: 'az', label: 'Name (A to Z)', key: 'names', expected: catalogue.map((p) => p.name).sort(byName) },
  { option: 'za', label: 'Name (Z to A)', key: 'names', expected: catalogue.map((p) => p.name).sort(byName).reverse() },
  { option: 'lohi', label: 'Price (low to high)', key: 'prices', expected: catalogue.map((p) => p.price).sort((a, b) => a - b) },
  { option: 'hilo', label: 'Price (high to low)', key: 'prices', expected: catalogue.map((p) => p.price).sort((a, b) => b - a) },
];

test.describe('SauceDemo inventory', () => {
  test('SD-TC-020 shows the six catalogue products with their prices', { tag: ['@smoke', '@regression'] }, async ({ loggedIn }) => {
    expect(await loggedIn.names()).toEqual(catalogue.map((p) => p.name));
    expect(await loggedIn.prices()).toEqual(catalogue.map((p) => p.price));
  });

  for (const c of sortCases) {
    test(`SD-TC-021 sort ${c.label}`, { tag: '@regression' }, async ({ loggedIn }) => {
      await loggedIn.sortBy(c.option);
      await expect(loggedIn.sortSelect).toHaveValue(c.option);
      const actual = c.key === 'names' ? await loggedIn.names() : await loggedIn.prices();
      expect(actual).toEqual(c.expected);
    });
  }

  test('SD-TC-022 product page shows the product that was clicked', { tag: '@regression' }, async ({ page, loggedIn, productPage }) => {
    for (const product of [catalogue[0], catalogue[3]]) {
      await loggedIn.openProduct(product.name);
      await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
      await expect(productPage.name).toHaveText(product.name);
      await expect(productPage.price).toHaveText(`$${product.price}`);
      await productPage.backButton.click();
    }
  });

  test('SD-TC-023 every product has its own image', { tag: '@regression' }, async ({ loggedIn }) => {
    const sources = await loggedIn.imageSources();
    expect(new Set(sources).size).toBe(6);
    for (const src of sources) expect(src).not.toContain('sl-404');
  });
});
