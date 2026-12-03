import { test, expect } from '../../../fixtures/saucedemo';
import { catalogue } from '../../../data/saucedemo';

test.describe('SauceDemo cart', () => {
  test('SD-TC-030 adding and removing on the inventory updates the badge', { tag: ['@smoke', '@regression'] }, async ({ loggedIn }) => {
    await loggedIn.add('Sauce Labs Backpack');
    await expect(loggedIn.header.cartBadge).toHaveText('1');
    await loggedIn.add('Sauce Labs Bike Light');
    await expect(loggedIn.header.cartBadge).toHaveText('2');
    await loggedIn.remove('Sauce Labs Backpack');
    await expect(loggedIn.header.cartBadge).toHaveText('1');
  });

  test('SD-TC-031 cart lists exactly the products that were added', { tag: '@regression' }, async ({ loggedIn, cartPage }) => {
    await loggedIn.add('Sauce Labs Fleece Jacket');
    await loggedIn.add('Sauce Labs Onesie');
    await loggedIn.header.openCart();
    expect((await cartPage.names()).sort()).toEqual(['Sauce Labs Fleece Jacket', 'Sauce Labs Onesie']);
  });

  test('SD-TC-032 removing from the cart page updates list and badge', { tag: '@regression' }, async ({ loggedIn, cartPage }) => {
    await loggedIn.add('Sauce Labs Backpack');
    await loggedIn.add('Sauce Labs Bolt T-Shirt');
    await loggedIn.header.openCart();
    await cartPage.remove('Sauce Labs Backpack');
    await expect(cartPage.itemNames).toHaveText(['Sauce Labs Bolt T-Shirt']);
    await expect(loggedIn.header.cartBadge).toHaveText('1');
  });

  test('SD-TC-033 cart survives navigation and a page reload', { tag: '@regression' }, async ({ page, loggedIn, cartPage }) => {
    await loggedIn.add('Sauce Labs Bike Light');
    await loggedIn.header.openCart();
    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    await page.reload();
    await expect(loggedIn.header.cartBadge).toHaveText('1');
  });

  test('SD-TC-034 all six products can be added', { tag: '@regression' }, async ({ loggedIn, cartPage }) => {
    await loggedIn.addAll();
    await expect(loggedIn.header.cartBadge).toHaveText(String(catalogue.length));
    await loggedIn.header.openCart();
    await expect(cartPage.itemNames).toHaveCount(catalogue.length);
  });
});
