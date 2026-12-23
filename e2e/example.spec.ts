import { test, expect } from '@playwright/test';

// Smoke test — proves the Playwright setup works end-to-end against the built app.
// Replace / expand with real user-journey specs as you build the app (see TASK.md, Feature 9):
// paginate the list, open and close a detail view, search, and hit a 404.
test('catalog loads and the About link navigates to /about', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();

  await page.getByRole('link', { name: 'About' }).click();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
});
