# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: search.spec.ts >> Product Search >> should open book detail page when a card is clicked
- Location: tests\search.spec.ts:58:7

# Error details

```
Error: expect(page).not.toHaveURL(expected) failed

Expected pattern: not /^https:\/\/bookcart\.azurewebsites\.net\/$/
Received string: "https://bookcart.azurewebsites.net/"
Timeout: 5000ms

Call log:
  - Expect "not toHaveURL" with timeout 5000ms
    9 × unexpected value "https://bookcart.azurewebsites.net/"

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
  - generic [ref=e37]:
    - generic [ref=e39]:
      - generic [ref=e41]:
        - generic [ref=e43]: All Categories
        - generic [ref=e44]:
          - generic [ref=e45]: Biography
          - separator
        - generic [ref=e46]:
          - generic [ref=e47]: Fiction
          - separator
        - generic [ref=e48]:
          - generic [ref=e49]: Mystery
          - separator
        - generic [ref=e50]:
          - generic [ref=e51]: Fantasy
          - separator
        - generic [ref=e52]:
          - generic [ref=e53]: Romance
          - separator
      - generic [ref=e55]:
        - generic [ref=e58]: Price Filter
        - generic [ref=e60] [cursor=pointer]:
          - slider [ref=e61]: "100"
          - generic:
            - generic:
              - generic:
                - generic: "100"
        - generic [ref=e63]:
          - strong [ref=e65]: ₹∞
          - generic [ref=e66]: to
          - strong [ref=e68]: "-₹∞"
    - heading "No books found." [level=1] [ref=e71]
```

# Test source

```ts
  1   | /**
  2   |  * search.spec.ts
  3   |  * ──────────────
  4   |  * Tests for product search and category navigation:
  5   |  *  • Search returns relevant books
  6   |  *  • Searching a non-existent term shows empty state
  7   |  *  • Category filtering shows correct books
  8   |  *  • Clicking a book card opens its detail page
  9   |  *  • URL reflects the current search term
  10  |  */
  11  | import { test, expect } from '../fixtures';
  12  | import { SEARCH_TERMS } from '../utils/test-data';
  13  | 
  14  | test.describe('Product Search', () => {
  15  |   test.beforeEach(async ({ homePage }) => {
  16  |     await homePage.navigate();
  17  |     await homePage.waitForBooksToLoad();
  18  |   });
  19  | 
  20  |   test('home page should display a grid of books', async ({ homePage }) => {
  21  |     await homePage.assertBooksVisible();
  22  |     const count = await homePage.getBookCount();
  23  |     expect(count).toBeGreaterThan(0);
  24  |   });
  25  | 
  26  |   test('should return results for a valid search term', async ({ searchPage, page }) => {
  27  |     await searchPage.searchViaNav(SEARCH_TERMS.valid);
  28  |     // URL should reflect search term
  29  |     await expect(page).toHaveURL(new RegExp(SEARCH_TERMS.valid, 'i'));
  30  |     await searchPage.assertResultsContainText(SEARCH_TERMS.valid);
  31  |   });
  32  | 
  33  |   test('should show no/empty results for an unknown search term', async ({
  34  |     searchPage,
  35  |     page,
  36  |   }) => {
  37  |     await page.goto('/');
  38  |     await searchPage.searchViaNav(SEARCH_TERMS.noResults);
  39  |     const count = await searchPage.getResultCount();
  40  |     expect(count).toBe(0);
  41  |   });
  42  | 
  43  |   test('should update results when search term changes', async ({ searchPage, page }) => {
  44  |     await page.goto('/');
  45  |     await searchPage.searchViaNav(SEARCH_TERMS.valid);
  46  |     const firstCount = await searchPage.getResultCount();
  47  | 
  48  |     // Clear and search again with a different term
  49  |     await page.goto('/');
  50  |     await searchPage.searchViaNav('Python');
  51  |     const secondCount = await searchPage.getResultCount();
  52  | 
  53  |     // Counts can differ — just assert both searches executed
  54  |     expect(firstCount).toBeGreaterThanOrEqual(0);
  55  |     expect(secondCount).toBeGreaterThanOrEqual(0);
  56  |   });
  57  | 
  58  |   test('should open book detail page when a card is clicked', async ({ page }) => {
  59  |     await page.goto('/');
  60  |     await page.waitForSelector('mat-card', { state: 'visible' });
  61  |     // Click the first book card title / image
  62  |     const firstCard = page.locator('mat-card').first();
  63  |     const titleText = await firstCard.locator('mat-card-title').first().textContent();
  64  |     await firstCard.locator('mat-card-title').first().click();
  65  |     await page.waitForLoadState('networkidle');
  66  | 
  67  |     // Should navigate away from home (detail URL varies by app)
> 68  |     await expect(page).not.toHaveURL(/^https:\/\/bookcart\.azurewebsites\.net\/$/);
      |                            ^ Error: expect(page).not.toHaveURL(expected) failed
  69  |     // The book title should appear on the detail page
  70  |     if (titleText) {
  71  |       await expect(
  72  |         page.locator(`text=${titleText.trim().slice(0, 20)}`)
  73  |       ).toBeVisible({ timeout: 10_000 });
  74  |     }
  75  |   });
  76  | });
  77  | 
  78  | test.describe('Category Navigation', () => {
  79  |   test.beforeEach(async ({ homePage }) => {
  80  |     await homePage.navigate();
  81  |     await homePage.waitForBooksToLoad();
  82  |   });
  83  | 
  84  |   test('should filter books when a category is selected', async ({ page }) => {
  85  |     // Wait for the sidebar category links
  86  |     const categoryLinks = page.locator('mat-list-item').filter({ hasText: /\w/ });
  87  |     const linkCount = await categoryLinks.count();
  88  | 
  89  |     if (linkCount > 0) {
  90  |       const firstCategory = categoryLinks.first();
  91  |       const categoryName = (await firstCategory.textContent()) ?? '';
  92  |       await firstCategory.click();
  93  |       await page.waitForLoadState('networkidle');
  94  | 
  95  |       // After clicking a category, books should still be visible
  96  |       await expect(page.locator('mat-card').first()).toBeVisible({ timeout: 10_000 });
  97  |     } else {
  98  |       // If no sidebar links exist, skip gracefully
  99  |       test.skip();
  100 |     }
  101 |   });
  102 | 
  103 |   test('should show all books after clearing a category filter', async ({ page }) => {
  104 |     await page.goto('/');
  105 |     await page.waitForLoadState('networkidle');
  106 |     const initialCount = await page.locator('mat-card').count();
  107 |     expect(initialCount).toBeGreaterThan(0);
  108 | 
  109 |     // Click "All" category if available
  110 |     const allLink = page.getByRole('link', { name: /all/i }).first();
  111 |     const allVisible = await allLink.isVisible().catch(() => false);
  112 |     if (allVisible) {
  113 |       await allLink.click();
  114 |       await page.waitForLoadState('networkidle');
  115 |       const afterCount = await page.locator('mat-card').count();
  116 |       expect(afterCount).toBeGreaterThanOrEqual(initialCount);
  117 |     }
  118 |   });
  119 | });
  120 | 
```