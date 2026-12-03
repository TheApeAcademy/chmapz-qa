import type { Locator, Page } from '@playwright/test';

/** Shared behaviour for every page object. Pages expose locators and intent-level actions, never assertions. */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Path relative to the project's baseURL. */
  protected abstract readonly path: string;

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** SauceDemo marks every testable element with data-test; other apps can still use getByTestId with their own attribute. */
  protected byTest(id: string): Locator {
    return this.page.locator(`[data-test="${id}"]`);
  }
}
