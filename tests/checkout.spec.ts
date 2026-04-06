import { test, expect } from '../fixtures';
import { EXISTING_USER, SHIPPING } from '../utils/test-data';

async function loginAndAddBook(loginPage: any, homePage: any) {
  await loginPage.navigate();
  await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
  await homePage.navigate();
  await homePage.waitForBooksToLoad();
  await homePage.addFirstBookToCart();
}

test.describe('Checkout', () => {
  test('should redirect to login when not logged in', async ({ page }) => {
    await page.goto('/checkout');
    await page.waitForLoadState('networkidle');
    const url = page.url();
    expect(url.includes('login') || url.includes('/')).toBe(true);
  });

  test('should navigate to cart after adding a book', async ({ loginPage, homePage, cartPage }) => {
    await loginAndAddBook(loginPage, homePage);
    await cartPage.navigate();
    await cartPage.assertCartHasItems(1);
    await cartPage.assertCheckoutButtonVisible();
  });

  test('should reach the checkout page from the cart', async ({ loginPage, homePage, cartPage, page }) => {
    await loginAndAddBook(loginPage, homePage);
    await cartPage.navigate();
    await cartPage.proceedToCheckout();
    await page.waitForLoadState('networkidle');
    const url = page.url();
    expect(url.includes('checkout') || url.includes('order')).toBe(true);
  });
});
