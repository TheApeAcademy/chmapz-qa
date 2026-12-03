import type { Page } from '@playwright/test';
import type { InventoryPage } from '../../../pages/saucedemo/InventoryPage';
import type { ProductPage } from '../../../pages/saucedemo/ProductPage';
import type { CartPage } from '../../../pages/saucedemo/CartPage';
import type { CheckoutInfoPage, CheckoutOverviewPage, CheckoutCompletePage } from '../../../pages/saucedemo/CheckoutPages';

/** The fixtures a data-driven check receives. */
export type Fixtures = {
  page: Page;
  loggedIn: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};
