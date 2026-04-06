import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('tbody tr');
    this.emptyCartMessage = page.locator(
      'text=/cart is empty/i'
    );
    this.checkoutButton = page.getByRole('button', {
      name: /checkout/i,
    });
  }

  async navigate() {
    await this.goto('/shopping-cart');
  }

  async getItemCount(): Promise<number> {
    const empty = await this.emptyCartMessage
      .isVisible()
      .catch(() => false);
    if (empty) return 0;
    return this.cartItems.count();
  }

  async increaseQuantityOfItem(index: number = 0) {
    const row = this.cartItems.nth(index);
    await row.locator('button').filter({ hasText: '+' })
      .first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async decreaseQuantityOfItem(index: number = 0) {
    const row = this.cartItems.nth(index);
    await row.locator('button').filter({ hasText: '-' })
      .first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async removeItemAtIndex(index: number = 0) {
    const row = this.cartItems.nth(index);
    await row.locator('mat-icon')
      .filter({ hasText: 'delete' }).first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async getItemQuantity(index: number = 0): Promise<number> {
    const row = this.cartItems.nth(index);
    const text = await row.locator('td').nth(2).textContent();
    return parseInt(text ?? '1', 10);
  }

  async proceedToCheckout() {
    await this.checkoutButton.waitFor({ state: 'visible' });
    await this.checkoutButton.click();
    await this.waitForPageReady();
  }

  async assertCartIsEmpty() {
    const count = await this.getItemCount();
    expect(count).toBe(0);
  }

  async assertCartHasItems(expectedCount: number) {
    const count = await this.getItemCount();
    expect(count).toBeGreaterThanOrEqual(expectedCount);
  }

  async assertCheckoutButtonVisible() {
    await expect(this.checkoutButton).toBeVisible();
  }
}