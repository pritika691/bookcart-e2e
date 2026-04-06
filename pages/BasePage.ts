import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage
 * --------
 * Every page object extends this class to inherit shared helpers:
 *  - navigation helpers
 *  - common header / nav interactions
 *  - wait utilities that replace any fixed sleeps
 */
export class BasePage {
  readonly page: Page;

  // ── Header / Nav ────────────────────────────────────────────────────────────
  readonly navSearchInput: Locator;
  readonly navCartIcon: Locator;
  readonly navLoginBtn: Locator;
  readonly navUserMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navSearchInput = page.getByPlaceholder('Search Books');
    this.navCartIcon = page.locator('mat-icon', { hasText: 'shopping_cart' });
    this.navLoginBtn = page.getByRole('button', { name: /login/i });
    this.navUserMenu = page.locator('.mat-menu-trigger');
  }

  // ── Navigation ──────────────────────────────────────────────────────────────
  async goto(path: string = '/') {
    await this.page.goto(path);
    await this.waitForPageReady();
  }

  async waitForPageReady() {
    // Wait for Angular's HTTP calls to settle (no fixed sleep)
    await this.page.waitForLoadState('networkidle');
  }

  // ── Search from nav ─────────────────────────────────────────────────────────
  async searchFor(term: string) {
    await this.navSearchInput.fill(term);
    await this.page.keyboard.press('Enter');
    await this.waitForPageReady();
  }

  // ── Cart badge count ─────────────────────────────────────────────────────────
  async getCartCount(): Promise<number> {
    const badge = this.page.locator('mat-badge-content');
    const visible = await badge.isVisible().catch(() => false);
    if (!visible) return 0;
    const text = await badge.textContent();
    return parseInt(text ?? '0', 10);
  }

  async goToCart() {
    await this.navCartIcon.click();
    await this.waitForPageReady();
  }

  // ── Auth helpers ─────────────────────────────────────────────────────────────
  async logout() {
    // Open user dropdown
    await this.page.locator('button', { hasText: /account_circle/i }).click();
    await this.page.getByRole('menuitem', { name: /logout/i }).click();
    await this.waitForPageReady();
  }

  async isLoggedIn(): Promise<boolean> {
    return this.page.locator('button', { hasText: /account_circle/i }).isVisible();
  }
}
