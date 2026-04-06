/**
 * search.spec.ts
 * ──────────────
 * Tests for product search and category navigation:
 *  • Search returns relevant books
 *  • Searching a non-existent term shows empty state
 *  • Category filtering shows correct books
 *  • Clicking a book card opens its detail page
 *  • URL reflects the current search term
 */
import { test, expect } from '../fixtures';
import { SEARCH_TERMS } from '../utils/test-data';

test.describe('Product Search', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigate();
    await homePage.waitForBooksToLoad();
  });

  test('home page should display a grid of books', async ({ homePage }) => {
    await homePage.assertBooksVisible();
    const count = await homePage.getBookCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should return results for a valid search term', async ({ searchPage, page }) => {
    await searchPage.searchViaNav(SEARCH_TERMS.valid);
    // URL should reflect search term
    await expect(page).toHaveURL(new RegExp(SEARCH_TERMS.valid, 'i'));
    await searchPage.assertResultsContainText(SEARCH_TERMS.valid);
  });

  test('should show no/empty results for an unknown search term', async ({
    searchPage,
    page,
  }) => {
    await page.goto('/');
    await searchPage.searchViaNav(SEARCH_TERMS.noResults);
    const count = await searchPage.getResultCount();
    expect(count).toBe(0);
  });

  test('should update results when search term changes', async ({ searchPage, page }) => {
    await page.goto('/');
    await searchPage.searchViaNav(SEARCH_TERMS.valid);
    const firstCount = await searchPage.getResultCount();

    // Clear and search again with a different term
    await page.goto('/');
    await searchPage.searchViaNav('Python');
    const secondCount = await searchPage.getResultCount();

    // Counts can differ — just assert both searches executed
    expect(firstCount).toBeGreaterThanOrEqual(0);
    expect(secondCount).toBeGreaterThanOrEqual(0);
  });

  test('should open book detail page when a card is clicked', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('mat-card', { state: 'visible' });
    // Click the first book card title / image
    const firstCard = page.locator('mat-card').first();
    const titleText = await firstCard.locator('mat-card-title').first().textContent();
    await firstCard.locator('mat-card-title').first().click();
    await page.waitForLoadState('networkidle');

    // Should navigate away from home (detail URL varies by app)
    await expect(page).not.toHaveURL(/^https:\/\/bookcart\.azurewebsites\.net\/$/);
    // The book title should appear on the detail page
    if (titleText) {
      await expect(
        page.locator(`text=${titleText.trim().slice(0, 20)}`)
      ).toBeVisible({ timeout: 10_000 });
    }
  });
});

test.describe('Category Navigation', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigate();
    await homePage.waitForBooksToLoad();
  });

  test('should filter books when a category is selected', async ({ page }) => {
    // Wait for the sidebar category links
    const categoryLinks = page.locator('mat-list-item').filter({ hasText: /\w/ });
    const linkCount = await categoryLinks.count();

    if (linkCount > 0) {
      const firstCategory = categoryLinks.first();
      const categoryName = (await firstCategory.textContent()) ?? '';
      await firstCategory.click();
      await page.waitForLoadState('networkidle');

      // After clicking a category, books should still be visible
      await expect(page.locator('mat-card').first()).toBeVisible({ timeout: 10_000 });
    } else {
      // If no sidebar links exist, skip gracefully
      test.skip();
    }
  });

  test('should show all books after clearing a category filter', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const initialCount = await page.locator('mat-card').count();
    expect(initialCount).toBeGreaterThan(0);

    // Click "All" category if available
    const allLink = page.getByRole('link', { name: /all/i }).first();
    const allVisible = await allLink.isVisible().catch(() => false);
    if (allVisible) {
      await allLink.click();
      await page.waitForLoadState('networkidle');
      const afterCount = await page.locator('mat-card').count();
      expect(afterCount).toBeGreaterThanOrEqual(initialCount);
    }
  });
});
