import type { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  readonly username: Locator = this.byTest('username');
  readonly password: Locator = this.byTest('password');
  readonly submit: Locator = this.byTest('login-button');
  readonly error: Locator = this.byTest('error');
  readonly acceptedUsernames: Locator = this.byTest('login-credentials');

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
