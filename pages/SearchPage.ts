import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  readonly bookCards: Locator;
  readonly noResultsMessage: Locator;
  readonly resultsHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.bookCards = page.locator('mat-card, app-book-card');
    this.noResultsMessage = page.locator('text=/no books found|no result/i');
    this.resultsHeading = page.locator('h5, h4, [class*="title"]').first();
  }

  async searchViaNav(term: string) {
    await this.searchFor(term);
    // Wait for results (or empty state) to render
    await this.page.waitForLoadState('networkidle');
  }

  async getResultCount(): Promise<number> {
    return this.bookCards.count();
  }

  async assertResultsContainText(text: string) {
    const count = await this.bookCards.count();
    expect(count).toBeGreaterThan(0);
    // At least the first result should mention the search term
    const cardTexts = await this.bookCards.allTextContents();
    const anyMatch = cardTexts.some((t) =>
      t.toLowerCase().includes(text.toLowerCase())
    );
    expect(anyMatch, `Expected at least one result to contain "${text}"`).toBe(true);
  }

  async assertNoResultsVisible() {
    // Either no cards rendered, or an explicit empty-state message
    const count = await this.bookCards.count();
    if (count === 0) return; // fine
    // If cards present but it's showing "no results" heading
    await expect(this.noResultsMessage).toBeVisible();
  }

  async assertUrlContainsSearchTerm(term: string) {
    await expect(this.page).toHaveURL(new RegExp(term, 'i'));
  }

  async clickFirstResult() {
    await this.bookCards.first().click();
    await this.waitForPageReady();
  }

  async addFirstResultToCart(): Promise<string> {
    const firstCard = this.bookCards.first();
    const title = (await firstCard.locator('mat-card-title').textContent()) ?? '';
    await firstCard.getByRole('button', { name: /add to cart/i }).click();
    await this.waitForPageReady();
    return title.trim();
  }
}
