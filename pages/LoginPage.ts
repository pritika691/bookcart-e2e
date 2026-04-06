import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.locator('mat-card-actions button');
    this.registerLink = page.getByRole('link', { name: /register/i });
  }

  async navigate() {
    await this.goto('/login');
  }

  async login(username: string, password: string) {
    await this.goto('/login');
    await this.page.waitForLoadState('networkidle');
    await this.usernameInput.waitFor({ state: 'visible' });
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async assertLoginSucceeded() {
    await expect(this.page).not.toHaveURL(/\/login/);
  }

  async assertLoginFailed() {
    await expect(this.page).toHaveURL(/\/login/);
  }
}
