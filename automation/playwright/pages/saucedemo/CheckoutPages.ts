import type { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export type Customer = { firstName: string; lastName: string; postalCode: string };

/** Step one: customer information. */
export class CheckoutInfoPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  readonly firstName: Locator = this.byTest('firstName');
  readonly lastName: Locator = this.byTest('lastName');
  readonly postalCode: Locator = this.byTest('postalCode');
  readonly continueButton: Locator = this.byTest('continue');
  readonly cancelButton: Locator = this.byTest('cancel');
  readonly error: Locator = this.byTest('error');

  async fill(customer: Partial<Customer>): Promise<void> {
    if (customer.firstName !== undefined) await this.firstName.fill(customer.firstName);
    if (customer.lastName !== undefined) await this.lastName.fill(customer.lastName);
    if (customer.postalCode !== undefined) await this.postalCode.fill(customer.postalCode);
  }

  async submit(customer: Partial<Customer>): Promise<void> {
    await this.fill(customer);
    await this.continueButton.click();
  }
}

/** Step two: order overview with totals. */
export class CheckoutOverviewPage extends BasePage {
  protected readonly path = '/checkout-step-two.html';

  readonly itemNames: Locator = this.byTest('inventory-item-name');
  readonly itemPrices: Locator = this.byTest('inventory-item-price');
  readonly subtotalLabel: Locator = this.byTest('subtotal-label');
  readonly taxLabel: Locator = this.byTest('tax-label');
  readonly totalLabel: Locator = this.byTest('total-label');
  readonly finishButton: Locator = this.byTest('finish');
  readonly cancelButton: Locator = this.byTest('cancel');

  /** "Item total: $29.99" -> 29.99 */
  private static amount(label: string | null): number {
    return Number((label ?? '').split('$')[1]);
  }

  async subtotal(): Promise<number> {
    return CheckoutOverviewPage.amount(await this.subtotalLabel.textContent());
  }
  async tax(): Promise<number> {
    return CheckoutOverviewPage.amount(await this.taxLabel.textContent());
  }
  async total(): Promise<number> {
    return CheckoutOverviewPage.amount(await this.totalLabel.textContent());
  }
  async linePrices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map((p) => Number(p.replace('$', '')));
  }
}

/** Order confirmation. */
export class CheckoutCompletePage extends BasePage {
  protected readonly path = '/checkout-complete.html';

  readonly header: Locator = this.byTest('complete-header');
  readonly text: Locator = this.byTest('complete-text');
  readonly backHomeButton: Locator = this.byTest('back-to-products');
}
