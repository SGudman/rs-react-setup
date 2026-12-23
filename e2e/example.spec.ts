import { test, expect } from '@playwright/test';

// Smoke test: the app loads and the navigation works.
test('catalog loads and the About link navigates to /about', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();

  await page.getByRole('link', { name: 'About' }).click();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
});
