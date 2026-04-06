import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // Book cards in the grid
  readonly bookCards: Locator;
  readonly categoryLinks: Locator;
  readonly addToCartButtons: Locator;

  constructor(page: Page) {
    super(page);
    this.bookCards = page.locator('mat-card, app-book-card');
    this.categoryLinks = page.locator('mat-list-item, [class*="category"]');
    this.addToCartButtons = page.getByRole('button', { name: /add to cart/i });
  }

  async navigate() {
    await this.goto('/');
  }

  async waitForBooksToLoad() {
    await this.page.waitForSelector('mat-card', { state: 'visible' });
  }

  async getBookCount(): Promise<number> {
    return this.bookCards.count();
  }

  // Add the first book visible on the page to the cart
  async addFirstBookToCart(): Promise<string> {
    await this.waitForBooksToLoad();
    const firstCard = this.bookCards.first();
    const titleEl = firstCard.locator('mat-card-title, [class*="title"]').first();
    const title = (await titleEl.textContent()) ?? 'Unknown';
    const addBtn = firstCard.getByRole('button', { name: /add to cart/i });
    await addBtn.click();
    await this.waitForPageReady();
    return title.trim();
  }

  // Add the Nth visible book to the cart (0-indexed)
  async addBookAtIndexToCart(index: number): Promise<string> {
    await this.waitForBooksToLoad();
    const card = this.bookCards.nth(index);
    const titleEl = card.locator('mat-card-title').first();
    const title = (await titleEl.textContent()) ?? 'Unknown';
    await card.getByRole('button', { name: /add to cart/i }).click();
    await this.waitForPageReady();
    return title.trim();
  }

  async clickCategoryByName(name: string) {
    await this.page.getByRole('link', { name: new RegExp(name, 'i') }).first().click();
    await this.waitForPageReady();
  }

  async assertBooksVisible() {
    await expect(this.bookCards.first()).toBeVisible();
  }

  async assertPageTitle(title: string) {
    await expect(this.page).toHaveTitle(new RegExp(title, 'i'));
  }
}
