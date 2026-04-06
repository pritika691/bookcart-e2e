# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> Registration >> should show error when registering with an existing username
- Location: tests\auth.spec.ts:108:7

# Error details

```
TimeoutError: locator.fill: Timeout 15000ms exceeded.
Call log:
  - waiting for getByPlaceholder('Username')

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
      - generic [ref=e41]: User Registration
      - generic [ref=e42]:
        - text: Already Registered?
        - button "Login" [ref=e43] [cursor=pointer]:
          - generic [ref=e44]: Login
    - generic [ref=e48]:
      - generic [ref=e51]:
        - generic [ref=e52]:
          - text: First name
          - generic [ref=e53]: "*"
        - textbox "First name" [ref=e55]: Pritika123
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: Last name
          - generic [ref=e61]: "*"
        - textbox "Last name" [active] [ref=e63]:
          - /placeholder: Last Name
          - text: Test
      - generic [ref=e67]:
        - generic [ref=e68]:
          - text: User name
          - generic [ref=e69]: "*"
        - textbox "User name" [ref=e71]
      - generic [ref=e75]:
        - generic [ref=e76]:
          - text: Password
          - generic [ref=e77]: "*"
        - textbox "Password" [ref=e79]
        - img [ref=e81]: visibility_off
      - generic [ref=e85]:
        - generic [ref=e86]:
          - text: Confirm Password
          - generic [ref=e87]: "*"
        - textbox "Confirm Password" [ref=e89]
        - img [ref=e91]: visibility_off
      - text: "Gender:"
      - radiogroup [ref=e93]:
        - generic [ref=e95]:
          - radio "Male" [ref=e98] [cursor=pointer]
          - generic [ref=e101]: Male
        - generic [ref=e103]:
          - radio "Female" [ref=e106] [cursor=pointer]
          - generic [ref=e109]: Female
      - button "Register" [ref=e111] [cursor=pointer]:
        - generic [ref=e112]: Register
```

# Test source

```ts
  1  | import { Page, Locator, expect } from '@playwright/test';
  2  | import { BasePage } from './BasePage';
  3  | 
  4  | export class RegisterPage extends BasePage {
  5  |   readonly firstNameInput: Locator;
  6  |   readonly lastNameInput: Locator;
  7  |   readonly usernameInput: Locator;
  8  |   readonly passwordInput: Locator;
  9  |   readonly confirmPasswordInput: Locator;
  10 |   readonly genderSelect: Locator;
  11 |   readonly registerButton: Locator;
  12 |   readonly loginLink: Locator;
  13 | 
  14 |   constructor(page: Page) {
  15 |     super(page);
  16 |     this.firstNameInput = page.getByPlaceholder('First Name');
  17 |     this.lastNameInput = page.getByPlaceholder('Last Name');
  18 |     this.usernameInput = page.getByPlaceholder('Username');
  19 |     this.passwordInput = page.getByPlaceholder('Password');
  20 |     this.confirmPasswordInput = page.getByPlaceholder('Confirm Password');
  21 |     this.genderSelect = page.locator('mat-select[formcontrolname="gender"], mat-select');
  22 |     this.registerButton = page.getByRole('button', { name: /register/i });
  23 |     this.loginLink = page.getByRole('link', { name: /login/i });
  24 |   }
  25 | 
  26 |   async navigate() {
  27 |     await this.goto('/register');
  28 |   }
  29 | 
  30 |   async fillRegistrationForm(userData: {
  31 |     firstName: string;
  32 |     lastName: string;
  33 |     username: string;
  34 |     password: string;
  35 |     gender: string;
  36 |   }) {
  37 |     await this.firstNameInput.waitFor({ state: 'visible' });
  38 |     await this.firstNameInput.fill(userData.firstName);
  39 |     await this.lastNameInput.fill(userData.lastName);
> 40 |     await this.usernameInput.fill(userData.username);
     |                              ^ TimeoutError: locator.fill: Timeout 15000ms exceeded.
  41 | 
  42 |     // Select gender from mat-select dropdown
  43 |     await this.genderSelect.click();
  44 |     await this.page
  45 |       .getByRole('option', { name: new RegExp(userData.gender, 'i') })
  46 |       .click();
  47 | 
  48 |     await this.passwordInput.fill(userData.password);
  49 |     await this.confirmPasswordInput.fill(userData.password);
  50 |   }
  51 | 
  52 |   async submitRegistration() {
  53 |     await this.registerButton.click();
  54 |     await this.waitForPageReady();
  55 |   }
  56 | 
  57 |   async assertRegistrationSucceeded() {
  58 |     // After registration the app should redirect to login page
  59 |     await expect(this.page).toHaveURL(/\/login/);
  60 |   }
  61 | 
  62 |   async assertUsernameAlreadyExists() {
  63 |     const error = this.page.locator('mat-error').filter({ hasText: /already exists|taken/i });
  64 |     await expect(error).toBeVisible();
  65 |   }
  66 | }
  67 | 
```