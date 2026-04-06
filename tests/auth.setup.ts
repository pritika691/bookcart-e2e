import { test as setup } from '@playwright/test';
import { EXISTING_USER, AUTH_FILE } from '../utils/test-data';

setup('save authenticated session to disk', async ({ page }) => {
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.getByPlaceholder('Username').fill(EXISTING_USER.username);
  await page.getByPlaceholder('Password').fill(EXISTING_USER.password);
  await page.locator('mat-card-actions button').click();
  await page.waitForLoadState('networkidle');
  await page.context().storageState({ path: AUTH_FILE });
  console.log('Auth state saved!');
});
