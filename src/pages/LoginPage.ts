import type { Locator, Page } from '@playwright/test';
import type { DemoUser } from '../data/users';

/**
 * The SauceDemo login screen.
 * Page objects perform actions. The spec file checks the result.
 * Locators use getByTestId because playwright.config.ts maps that to data-test.
 */
export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;
  /** The button on the error banner. Clicking it removes the message. */
  readonly errorCloseButton: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.error = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async login(user: DemoUser | { username: string; password: string }): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }
}
