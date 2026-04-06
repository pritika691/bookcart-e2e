import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  // Shipping form
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipInput: Locator;
  readonly countryInput: Locator;

  // Navigation buttons inside the stepper
  readonly placeOrderButton: Locator;
  readonly nextButton: Locator;

  // Confirmation
  readonly orderConfirmationHeading: Locator;
  readonly orderIdText: Locator;

  constructor(page: Page) {
    super(page);
    // Mat-form-field inputs – prefer label/placeholder selectors
    this.firstNameInput = page.getByPlaceholder(/first name/i);
    this.lastNameInput = page.getByPlaceholder(/last name/i);
    this.emailInput = page.getByPlaceholder(/email/i);
    this.phoneInput = page.getByPlaceholder(/phone/i);
    this.addressInput = page.getByPlaceholder(/address/i);
    this.cityInput = page.getByPlaceholder(/city/i);
    this.stateInput = page.getByPlaceholder(/state/i);
    this.zipInput = page.getByPlaceholder(/zip|postal/i);
    this.countryInput = page.getByPlaceholder(/country/i);

    this.placeOrderButton = page.getByRole('button', { name: /place order/i });
    this.nextButton = page.getByRole('button', { name: /next/i });

    this.orderConfirmationHeading = page.locator(
      'text=/order placed|thank you|success|order confirmed/i'
    );
    this.orderIdText = page.locator('[class*="order-id"], text=/order #|order id/i');
  }

  async navigate() {
    await this.goto('/checkout');
  }

  async fillShippingForm(shipping: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  }) {
    await this.firstNameInput.waitFor({ state: 'visible' });
    await this.firstNameInput.fill(shipping.firstName);
    await this.lastNameInput.fill(shipping.lastName);
    await this.emailInput.fill(shipping.email);
    await this.phoneInput.fill(shipping.phone);
    await this.addressInput.fill(shipping.address);
    await this.cityInput.fill(shipping.city);
    await this.stateInput.fill(shipping.state);
    await this.zipInput.fill(shipping.zip);
    await this.countryInput.fill(shipping.country);
  }

  async clickNext() {
    await this.nextButton.click();
    await this.waitForPageReady();
  }

  async placeOrder() {
    await this.placeOrderButton.waitFor({ state: 'visible' });
    await this.placeOrderButton.click();
    await this.waitForPageReady();
  }

  async assertOnCheckoutPage() {
    await expect(this.page).toHaveURL(/checkout/);
  }

  async assertOrderConfirmed() {
    await expect(this.orderConfirmationHeading).toBeVisible({ timeout: 20_000 });
  }
}
