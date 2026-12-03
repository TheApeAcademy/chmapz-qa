import type { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';
import { slug } from './InventoryPage';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  readonly itemNames: Locator = this.byTest('inventory-item-name');
  readonly checkoutButton: Locator = this.byTest('checkout');
  readonly continueShoppingButton: Locator = this.byTest('continue-shopping');

  async names(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async remove(productName: string): Promise<void> {
    await this.byTest(`remove-${slug(productName)}`).click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
