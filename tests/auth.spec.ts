/**
 * auth.spec.ts
 * ────────────
 * Tests for user authentication:
 *  • Successful login with valid credentials
 *  • Failed login with wrong password
 *  • New user registration
 *  • Duplicate username rejection
 *  • Logout flow
 */
import { test, expect } from '../fixtures';
import { EXISTING_USER, NEW_USER } from '../utils/test-data';

// Each describe block uses `beforeEach` to land on the correct page,
// ensuring tests are fully independent of each other.

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should display the login form', async ({ page }) => {
    await expect(page.getByPlaceholder('Username')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ loginPage }) => {
    await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
    await loginPage.assertLoginSucceeded();
  });

  test('should show an error / stay on login page with wrong password', async ({
    loginPage,
    page,
  }) => {
    await loginPage.login(EXISTING_USER.username, 'WRONG_PASSWORD_!');
    // Stays on the login page (either URL or visible error)
    await loginPage.assertLoginFailed();
  });

  test('should show an error when username is blank', async ({ page }) => {
    await page.getByPlaceholder('Password').fill('somepassword');
    await page.getByRole('button', { name: /login/i }).click();
    // Username field should show a validation error
    await expect(page.locator('mat-error').first()).toBeVisible();
  });

  test('should navigate to register page via link', async ({ page }) => {
    await page.getByRole('link', { name: /register/i }).click();
    await expect(page).toHaveURL(/register/);
  });
});

test.describe('Logout', () => {
  test('should logout and redirect to home', async ({ loginPage, page }) => {
    await loginPage.navigate();
    await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
    await loginPage.assertLoginSucceeded();

    // Open user menu and click logout
    await page.locator('mat-icon', { hasText: 'account_circle' }).click();
    await page.getByRole('menuitem', { name: /logout/i }).click();
    await page.waitForLoadState('networkidle');

    // Should no longer see the account icon, login button reappears
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
  });
});

test.describe('Registration', () => {
  // Each registration test gets a unique username so they don't collide
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.navigate();
  });

  test('should display the registration form', async ({ page }) => {
    await expect(page.getByPlaceholder('First Name')).toBeVisible();
    await expect(page.getByPlaceholder('Last Name')).toBeVisible();
    await expect(page.getByPlaceholder('Username')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();
  });

  test('should register a new user successfully', async ({ registerPage }) => {
    const uniqueUser = {
      ...NEW_USER,
      username: `auto_${Date.now()}`,
    };
    await registerPage.fillRegistrationForm(uniqueUser);
    await registerPage.submitRegistration();
    await registerPage.assertRegistrationSucceeded();
  });

  test('should show validation error when passwords do not match', async ({ page }) => {
    await page.getByPlaceholder('First Name').fill('Test');
    await page.getByPlaceholder('Last Name').fill('User');
    await page.getByPlaceholder('Username').fill(`mismatch_${Date.now()}`);
    // Select gender
    await page.locator('mat-select').first().click();
    await page.getByRole('option', { name: /male/i }).first().click();
    await page.getByPlaceholder('Password').fill('Test@1234');
    await page.getByPlaceholder('Confirm Password').fill('Different@5678');
    await page.getByRole('button', { name: /register/i }).click();
    // A mat-error about password mismatch should appear
    await expect(page.locator('mat-error').first()).toBeVisible();
  });

  test('should show error when registering with an existing username', async ({
    registerPage,
    page,
  }) => {
    // Use the well-known admin username which definitely exists
    await registerPage.fillRegistrationForm({
      firstName: EXISTING_USER.username,
      lastName: 'Test',
      username: EXISTING_USER.username,
      password: 'Test@1234',
      gender: 'Male',
    });
    await registerPage.submitRegistration();
    // Either stays on the same page or shows an inline error
    const staysOnRegister = page.url().includes('register');
    const hasError = await page.locator('mat-error, [class*="error"], mat-snack-bar-container').first().isVisible().catch(() => false);
    expect(staysOnRegister || hasError).toBe(true);
  });
});
