/**
 * visual.spec.ts
 * ──────────────
 * Visual regression tests using Playwright's built-in screenshot comparison.
 *
 * FIRST RUN: Snapshots do not exist yet, so Playwright generates them as
 * "golden" baselines (tests will fail on first run — this is expected).
 * Run `npx playwright test tests/visual --update-snapshots` to create baselines.
 *
 * SUBSEQUENT RUNS: Each screenshot is pixel-diffed against its baseline.
 * A configurable threshold allows minor rendering differences across platforms.
 *
 * Snapshots are stored in: tests/visual.spec.ts-snapshots/
 */
import { test, expect } from '@playwright/test';

// Allow up to 0.3 % of pixels to differ (handles sub-pixel antialiasing)
const DIFF_THRESHOLD = 0.003;

test.describe('Visual Regression', () => {
  test('home page layout matches baseline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Wait for book cards to appear before snapping
    await page.waitForSelector('mat-card', { state: 'visible' });

    await expect(page).toHaveScreenshot('home-page.png', {
      fullPage: true,
      maxDiffRatio: DIFF_THRESHOLD,
      // Mask dynamic areas that change every run (e.g. banners, timestamps)
      mask: [page.locator('mat-badge-content')],
    });
  });

  test('login page layout matches baseline', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[placeholder="Username"]', { state: 'visible' });

    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffRatio: DIFF_THRESHOLD,
    });
  });

  test('register page layout matches baseline', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[placeholder="First Name"]', { state: 'visible' });

    await expect(page).toHaveScreenshot('register-page.png', {
      maxDiffRatio: DIFF_THRESHOLD,
    });
  });

  test('book card component matches baseline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('mat-card', { state: 'visible' });

    const firstCard = page.locator('mat-card').first();
    await expect(firstCard).toHaveScreenshot('book-card-component.png', {
      maxDiffRatio: DIFF_THRESHOLD,
    });
  });

  test('search results page layout matches baseline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const searchInput = page.getByPlaceholder('Search Books');
    await searchInput.fill('Harry');
    await page.keyboard.press('Enter');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('mat-card', { state: 'visible' });

    await expect(page).toHaveScreenshot('search-results.png', {
      fullPage: true,
      maxDiffRatio: DIFF_THRESHOLD,
    });
  });
});
