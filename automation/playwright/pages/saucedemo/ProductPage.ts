import type { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ProductPage extends BasePage {
  protected readonly path = '/inventory-item.html';

  readonly name: Locator = this.byTest('inventory-item-name');
  readonly price: Locator = this.byTest('inventory-item-price');
  readonly backButton: Locator = this.byTest('back-to-products');
}
