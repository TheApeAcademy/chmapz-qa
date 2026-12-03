import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { HeaderComponent } from './HeaderComponent';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** "Sauce Labs Bolt T-Shirt" -> "sauce-labs-bolt-t-shirt", the suffix SauceDemo uses in data-test ids. */
export const slug = (productName: string) => productName.toLowerCase().replace(/ /g, '-');

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  readonly header: HeaderComponent;

  readonly title: Locator = this.byTest('title');
  readonly items: Locator = this.byTest('inventory-item');
  readonly itemNames: Locator = this.byTest('inventory-item-name');
  readonly itemPrices: Locator = this.byTest('inventory-item-price');
  readonly itemImages: Locator = this.page.locator('img.inventory_item_img');
  readonly sortSelect: Locator = this.byTest('product-sort-container');
  readonly addButtons: Locator = this.page.locator('[data-test^="add-to-cart"]');
  readonly removeButtons: Locator = this.page.locator('[data-test^="remove"]');

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
  }

  async names(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  /** Prices as numbers, in the order shown. */
  async prices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map((p) => Number(p.replace('$', '')));
  }

  async imageSources(): Promise<string[]> {
    return this.itemImages.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src') ?? ''));
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async add(productName: string): Promise<void> {
    await this.byTest(`add-to-cart-${slug(productName)}`).click();
  }

  async remove(productName: string): Promise<void> {
    await this.byTest(`remove-${slug(productName)}`).click();
  }

  async addAll(): Promise<void> {
    const count = await this.addButtons.count();
    // Click from the last one: each click swaps that button for "Remove", which shifts a positional locator.
    for (let i = count - 1; i >= 0; i--) await this.addButtons.nth(i).click();
  }

  async openProduct(productName: string): Promise<void> {
    await this.itemNames.filter({ hasText: productName }).click();
    // The product page reuses the same data-test ids and the SPA changes the URL before it renders,
    // so wait for an element that exists only on the product page.
    await this.page.waitForURL(/inventory-item\.html/);
    await this.byTest('back-to-products').waitFor();
  }
}
