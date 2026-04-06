import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly genderSelect: Locator;
  readonly registerButton: Locator;
  readonly loginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.confirmPasswordInput = page.getByPlaceholder('Confirm Password');
    this.genderSelect = page.locator('mat-select[formcontrolname="gender"], mat-select');
    this.registerButton = page.getByRole('button', { name: /register/i });
    this.loginLink = page.getByRole('link', { name: /login/i });
  }

  async navigate() {
    await this.goto('/register');
  }

  async fillRegistrationForm(userData: {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    gender: string;
  }) {
    await this.firstNameInput.waitFor({ state: 'visible' });
    await this.firstNameInput.fill(userData.firstName);
    await this.lastNameInput.fill(userData.lastName);
    await this.usernameInput.fill(userData.username);

    // Select gender from mat-select dropdown
    await this.genderSelect.click();
    await this.page
      .getByRole('option', { name: new RegExp(userData.gender, 'i') })
      .click();

    await this.passwordInput.fill(userData.password);
    await this.confirmPasswordInput.fill(userData.password);
  }

  async submitRegistration() {
    await this.registerButton.click();
    await this.waitForPageReady();
  }

  async assertRegistrationSucceeded() {
    // After registration the app should redirect to login page
    await expect(this.page).toHaveURL(/\/login/);
  }

  async assertUsernameAlreadyExists() {
    const error = this.page.locator('mat-error').filter({ hasText: /already exists|taken/i });
    await expect(error).toBeVisible();
  }
}
