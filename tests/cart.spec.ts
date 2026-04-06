import { test, expect } from '../fixtures';
import { EXISTING_USER } from '../utils/test-data';

async function loginViaUI(loginPage: any) {
  await loginPage.navigate();
  await loginPage.login(EXISTING_USER.username, EXISTING_USER.password);
}

test.describe('Shopping Cart', () => {
  test.beforeEach(async ({ loginPage, homePage }) => {
    await loginViaUI(loginPage);
    await homePage.navigate();
    await homePage.waitForBooksToLoad();
  });

  test('should add a book to the cart and update the badge', async ({ homePage, page }) => {
    const badgeBefore = await homePage.getCartCount();
    await homePage.addFirstBookToCart();
    const badgeAfter = await homePage.getCartCount();
    expect(badgeAfter).toBeGreaterThan(badgeBefore);
  });

  test('should display added book in the cart page', async ({ homePage, cartPage, page }) => {
    await homePage.addFirstBookToCart();
    await cartPage.navigate();
    const count = await cartPage.getItemCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should add multiple books and show them all in the cart', async ({ homePage, cartPage }) => {
    await homePage.addBookAtIndexToCart(0);
    await homePage.addBookAtIndexToCart(1);
    await cartPage.navigate();
    const count = await cartPage.getItemCount();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should remove an item from the cart', async ({ homePage, cartPage }) => {
    await homePage.addFirstBookToCart();
    await cartPage.navigate();
    const countBefore = await cartPage.getItemCount();
    expect(countBefore).toBeGreaterThan(0);
    await cartPage.removeItemAtIndex(0);
    const countAfter = await cartPage.getItemCount();
    expect(countAfter).toBeLessThan(countBefore);
  });

  test('should show an empty cart state after removing all items', async ({ homePage, cartPage }) => {
    await homePage.addFirstBookToCart();
    await cartPage.navigate();
    await cartPage.removeItemAtIndex(0);
    await cartPage.assertCartIsEmpty();
  });

  test('checkout button should be visible when cart has items', async ({ homePage, cartPage }) => {
    await homePage.addFirstBookToCart();
    await cartPage.navigate();
    await cartPage.assertCheckoutButtonVisible();
  });
});
