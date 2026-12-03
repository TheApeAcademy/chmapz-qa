import { test, expect } from '../../../fixtures/saucedemo';
import { catalogue, customer, messages, TAX_RATE } from '../../../data/saucedemo';

const round2 = (n: number) => Math.round(n * 100) / 100;

test.describe('SauceDemo checkout', () => {
  test('SD-TC-040 happy path: two products, correct totals, order confirmed', { tag: ['@smoke', '@regression'] }, async ({
    page,
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    const picked = [catalogue[0], catalogue[3]]; // Backpack 29.99 + Fleece Jacket 49.99
    for (const p of picked) await loggedIn.add(p.name);
    await loggedIn.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    const expectedSubtotal = round2(picked.reduce((s, p) => s + p.price, 0));
    const expectedTax = round2(expectedSubtotal * TAX_RATE);
    expect(await checkoutOverviewPage.subtotal()).toBe(expectedSubtotal);
    expect(await checkoutOverviewPage.tax()).toBe(expectedTax);
    expect(await checkoutOverviewPage.total()).toBe(round2(expectedSubtotal + expectedTax));

    await checkoutOverviewPage.finishButton.click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutCompletePage.header).toHaveText(messages.orderComplete);
    await expect(loggedIn.header.cartBadge).toBeHidden();
    await checkoutCompletePage.backHomeButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  const validation = [
    { case: 'first name missing', data: { ...customer, firstName: '' }, error: messages.firstNameRequired },
    { case: 'last name missing', data: { ...customer, lastName: '' }, error: messages.lastNameRequired },
    { case: 'postal code missing', data: { ...customer, postalCode: '' }, error: messages.postalCodeRequired },
    { case: 'all fields empty', data: { firstName: '', lastName: '', postalCode: '' }, error: messages.firstNameRequired },
  ];

  for (const v of validation) {
    test(`SD-TC-041 validation: ${v.case}`, { tag: '@regression' }, async ({ page, loggedIn, cartPage, checkoutInfoPage }) => {
      await loggedIn.add('Sauce Labs Onesie');
      await loggedIn.header.openCart();
      await cartPage.checkout();
      await checkoutInfoPage.submit(v.data);
      await expect(checkoutInfoPage.error).toHaveText(v.error);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('SD-TC-042 cancel on the overview returns to the inventory and keeps the cart', { tag: '@regression' }, async ({
    page,
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await loggedIn.add('Sauce Labs Onesie');
    await loggedIn.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);
    await checkoutOverviewPage.cancelButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(loggedIn.header.cartBadge).toHaveText('1');
  });

  test('SD-TC-043 checkout overview shows the item total as currency (two decimals)', { tag: '@regression' }, async ({
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    test.fail(true, 'Known defect SD-014');
    // Five items worth 121.95 in total, added cheapest first. In JavaScript
    // 9.99 + 15.99 + 15.99 + 29.99 + 49.99 === 121.94999999999999, so an unformatted sum shows up here.
    const cheapestFirst = catalogue.filter((p) => p.name !== 'Sauce Labs Onesie').sort((a, b) => a.price - b.price);
    for (const p of cheapestFirst) await loggedIn.add(p.name);
    await loggedIn.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);
    await expect(checkoutOverviewPage.subtotalLabel).toHaveText(/^Item total: \$\d+\.\d{2}$/);
    await expect(checkoutOverviewPage.totalLabel).toHaveText(/^Total: \$\d+\.\d{2}$/);
  });

  test('SD-TC-044 checkout with an empty cart is not possible', { tag: '@regression' }, async ({ page, loggedIn, cartPage }) => {
    test.fail(true, 'Known defect SD-015');
    await loggedIn.header.openCart();
    await expect(cartPage.itemNames).toHaveCount(0);
    await cartPage.checkout();
    // Expected behaviour for a shop: an empty cart cannot start checkout.
    await expect(page).toHaveURL(/cart\.html/);
  });
});
