import type { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ChampzzLoginPage extends BasePage {
  protected readonly path = '/login';

  static readonly INVALID_CREDENTIALS = 'That username/email and password do not match.';

  readonly username: Locator = this.page.getByLabel('Username or email');
  readonly password: Locator = this.page.getByLabel('Password', { exact: true });
  readonly submit: Locator = this.page.getByRole('button', { name: 'Sign in' });
  readonly invalidCredentials: Locator = this.page.getByText(ChampzzLoginPage.INVALID_CREDENTIALS);

  async login(user: string, pass: string): Promise<void> {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.submit.click();
  }
}
