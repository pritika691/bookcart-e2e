# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> Logout >> should logout and redirect to home
- Location: tests\auth.spec.ts:56:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /login/i })
Expected: visible
Error: strict mode violation: getByRole('button', { name: /login/i }) resolved to 2 elements:
    1) <button tabindex="0" color="primary" mat-flat-button="" mattooltip="Login" cdk-describedby-host="ng-1" _ngcontent-ng-c1652302024="" mat-ripple-loader-uninitialized="" aria-describedby="cdk-describedby-message-ng-1-5" mat-ripple-loader-class-name="mat-mdc-button-ripple" class="mat-mdc-tooltip-trigger mdc-button mdc-button--unelevated mat-mdc-unelevated-button mat-primary mat-mdc-button-base ng-star-inserted link-active">…</button> aka locator('mat-toolbar-row').getByRole('button', { name: 'Login' })
    2) <button color="primary" mat-raised-button="" mat-ripple-loader-uninitialized="" mat-ripple-loader-class-name="mat-mdc-button-ripple" class="mdc-button mdc-button--raised mat-mdc-raised-button mat-primary mat-mdc-button-base">…</button> aka locator('mat-card-actions').getByRole('button', { name: 'Login' })

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('button', { name: /login/i })

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e4]:
    - button "Book Cart" [ref=e6] [cursor=pointer]:
      - img [ref=e7]: book
      - generic [ref=e8]: Book Cart
    - combobox "search" [ref=e14]
    - generic [ref=e15]:
      - button [ref=e16] [cursor=pointer]:
        - img [ref=e17]:
          - text: shopping_cart
          - generic: "0"
      - button "Login" [ref=e20] [cursor=pointer]:
        - generic [ref=e21]: Login
      - link "Swagger icon Swagger" [ref=e24] [cursor=pointer]:
        - /url: /swagger/index.html
        - generic [ref=e25]:
          - img "Swagger icon" [ref=e27]
          - text: Swagger
      - link " GitHub" [ref=e30] [cursor=pointer]:
        - /url: https://github.com/AnkitSharma-007/bookcart
        - generic [ref=e31]:
          - generic [ref=e32]: 
          - text: GitHub
  - generic [ref=e38]:
    - generic [ref=e39]:
      - generic [ref=e41]: Login
      - generic [ref=e42]:
        - text: New User?
        - button "Register" [ref=e43] [cursor=pointer]:
          - generic [ref=e44]: Register
    - generic [ref=e48]:
      - generic [ref=e51]:
        - generic [ref=e52]:
          - text: Username
          - generic [ref=e53]: "*"
        - textbox "Username" [ref=e55]
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: Password
          - generic [ref=e61]: "*"
        - textbox "Password" [ref=e63]
        - img [ref=e65]: visibility_off
      - button "Login" [ref=e68] [cursor=pointer]:
        - generic [ref=e69]: Login
```

# Test source

```ts
  1   | /**
  2   |  * auth.spec.ts
  3   |  * ────────────
  4   |  * Tests for user authentication:
  5   |  *  • Successful login with valid credentials
  6   |  *  • Failed login with wrong password
  7   |  *  • New user registration
  8   |  *  • Duplicate username rejection
  9   |  *  • Logout flow
  10  |  */
  11  | import { test, expect } from '../fixtures';
  12  | import { EXISTING_USER, NEW_USER } from '../utils/test-data';
  13  | 
  14  | // Each describe block uses `beforeEach` to land on the correct page,
  15  | // ensuring tests are fully independent of each other.
  16  | 
  17  | test.describe('Login', () => {
  18  |   test.beforeEach(async ({ loginPage }) => {
  19  |     await loginPage.navigate();
  20  |   });
  21  | 
  22  |   test('should display the login form', async ({ page }) => {
  23  |     await expect(page.getByPlaceholder('Username')).toBeVisible();
  24  |     await expect(page.getByPlaceholder('Password')).toBeVisible();
  25  |     await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
  26  |   });
  27  | 
  28  |   test('should login successfully with valid credentials', async ({ loginPage }) => {
  29  |     await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
  30  |     await loginPage.assertLoginSucceeded();
  31  |   });
  32  | 
  33  |   test('should show an error / stay on login page with wrong password', async ({
  34  |     loginPage,
  35  |     page,
  36  |   }) => {
  37  |     await loginPage.login(EXISTING_USER.username, 'WRONG_PASSWORD_!');
  38  |     // Stays on the login page (either URL or visible error)
  39  |     await loginPage.assertLoginFailed();
  40  |   });
  41  | 
  42  |   test('should show an error when username is blank', async ({ page }) => {
  43  |     await page.getByPlaceholder('Password').fill('somepassword');
  44  |     await page.getByRole('button', { name: /login/i }).click();
  45  |     // Username field should show a validation error
  46  |     await expect(page.locator('mat-error').first()).toBeVisible();
  47  |   });
  48  | 
  49  |   test('should navigate to register page via link', async ({ page }) => {
  50  |     await page.getByRole('link', { name: /register/i }).click();
  51  |     await expect(page).toHaveURL(/register/);
  52  |   });
  53  | });
  54  | 
  55  | test.describe('Logout', () => {
  56  |   test('should logout and redirect to home', async ({ loginPage, page }) => {
  57  |     await loginPage.navigate();
  58  |     await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
  59  |     await loginPage.assertLoginSucceeded();
  60  | 
  61  |     // Open user menu and click logout
  62  |     await page.locator('mat-icon', { hasText: 'account_circle' }).click();
  63  |     await page.getByRole('menuitem', { name: /logout/i }).click();
  64  |     await page.waitForLoadState('networkidle');
  65  | 
  66  |     // Should no longer see the account icon, login button reappears
> 67  |     await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
      |                                                                ^ Error: expect(locator).toBeVisible() failed
  68  |   });
  69  | });
  70  | 
  71  | test.describe('Registration', () => {
  72  |   // Each registration test gets a unique username so they don't collide
  73  |   test.beforeEach(async ({ registerPage }) => {
  74  |     await registerPage.navigate();
  75  |   });
  76  | 
  77  |   test('should display the registration form', async ({ page }) => {
  78  |     await expect(page.getByPlaceholder('First Name')).toBeVisible();
  79  |     await expect(page.getByPlaceholder('Last Name')).toBeVisible();
  80  |     await expect(page.getByPlaceholder('Username')).toBeVisible();
  81  |     await expect(page.getByPlaceholder('Password')).toBeVisible();
  82  |   });
  83  | 
  84  |   test('should register a new user successfully', async ({ registerPage }) => {
  85  |     const uniqueUser = {
  86  |       ...NEW_USER,
  87  |       username: `auto_${Date.now()}`,
  88  |     };
  89  |     await registerPage.fillRegistrationForm(uniqueUser);
  90  |     await registerPage.submitRegistration();
  91  |     await registerPage.assertRegistrationSucceeded();
  92  |   });
  93  | 
  94  |   test('should show validation error when passwords do not match', async ({ page }) => {
  95  |     await page.getByPlaceholder('First Name').fill('Test');
  96  |     await page.getByPlaceholder('Last Name').fill('User');
  97  |     await page.getByPlaceholder('Username').fill(`mismatch_${Date.now()}`);
  98  |     // Select gender
  99  |     await page.locator('mat-select').first().click();
  100 |     await page.getByRole('option', { name: /male/i }).first().click();
  101 |     await page.getByPlaceholder('Password').fill('Test@1234');
  102 |     await page.getByPlaceholder('Confirm Password').fill('Different@5678');
  103 |     await page.getByRole('button', { name: /register/i }).click();
  104 |     // A mat-error about password mismatch should appear
  105 |     await expect(page.locator('mat-error').first()).toBeVisible();
  106 |   });
  107 | 
  108 |   test('should show error when registering with an existing username', async ({
  109 |     registerPage,
  110 |     page,
  111 |   }) => {
  112 |     // Use the well-known admin username which definitely exists
  113 |     await registerPage.fillRegistrationForm({
  114 |       firstName: EXISTING_USER.username,
  115 |       lastName: 'Test',
  116 |       username: EXISTING_USER.username,
  117 |       password: 'Test@1234',
  118 |       gender: 'Male',
  119 |     });
  120 |     await registerPage.submitRegistration();
  121 |     // Either stays on the same page or shows an inline error
  122 |     const staysOnRegister = page.url().includes('register');
  123 |     const hasError = await page.locator('mat-error, [class*="error"], mat-snack-bar-container').first().isVisible().catch(() => false);
  124 |     expect(staysOnRegister || hasError).toBe(true);
  125 |   });
  126 | });
  127 | 
```