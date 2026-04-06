# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cart.spec.ts >> Shopping Cart >> should add multiple books and show them all in the cart
- Location: tests\cart.spec.ts:30:7

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('mat-card, app-book-card').first().getByRole('button', { name: /add to cart/i })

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
  1  | import { Page, Locator, expect } from '@playwright/test';
  2  | import { BasePage } from './BasePage';
  3  | 
  4  | export class HomePage extends BasePage {
  5  |   // Book cards in the grid
  6  |   readonly bookCards: Locator;
  7  |   readonly categoryLinks: Locator;
  8  |   readonly addToCartButtons: Locator;
  9  | 
  10 |   constructor(page: Page) {
  11 |     super(page);
  12 |     this.bookCards = page.locator('mat-card, app-book-card');
  13 |     this.categoryLinks = page.locator('mat-list-item, [class*="category"]');
  14 |     this.addToCartButtons = page.getByRole('button', { name: /add to cart/i });
  15 |   }
  16 | 
  17 |   async navigate() {
  18 |     await this.goto('/');
  19 |   }
  20 | 
  21 |   async waitForBooksToLoad() {
  22 |     await this.page.waitForSelector('mat-card', { state: 'visible' });
  23 |   }
  24 | 
  25 |   async getBookCount(): Promise<number> {
  26 |     return this.bookCards.count();
  27 |   }
  28 | 
  29 |   // Add the first book visible on the page to the cart
  30 |   async addFirstBookToCart(): Promise<string> {
  31 |     await this.waitForBooksToLoad();
  32 |     const firstCard = this.bookCards.first();
  33 |     const titleEl = firstCard.locator('mat-card-title, [class*="title"]').first();
  34 |     const title = (await titleEl.textContent()) ?? 'Unknown';
  35 |     const addBtn = firstCard.getByRole('button', { name: /add to cart/i });
  36 |     await addBtn.click();
  37 |     await this.waitForPageReady();
  38 |     return title.trim();
  39 |   }
  40 | 
  41 |   // Add the Nth visible book to the cart (0-indexed)
  42 |   async addBookAtIndexToCart(index: number): Promise<string> {
  43 |     await this.waitForBooksToLoad();
  44 |     const card = this.bookCards.nth(index);
  45 |     const titleEl = card.locator('mat-card-title').first();
  46 |     const title = (await titleEl.textContent()) ?? 'Unknown';
> 47 |     await card.getByRole('button', { name: /add to cart/i }).click();
     |                                                              ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  48 |     await this.waitForPageReady();
  49 |     return title.trim();
  50 |   }
  51 | 
  52 |   async clickCategoryByName(name: string) {
  53 |     await this.page.getByRole('link', { name: new RegExp(name, 'i') }).first().click();
  54 |     await this.waitForPageReady();
  55 |   }
  56 | 
  57 |   async assertBooksVisible() {
  58 |     await expect(this.bookCards.first()).toBeVisible();
  59 |   }
  60 | 
  61 |   async assertPageTitle(title: string) {
  62 |     await expect(this.page).toHaveTitle(new RegExp(title, 'i'));
  63 |   }
  64 | }
  65 | 
```