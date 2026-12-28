import { test, expect } from '@playwright/test';

const products = [
  { id: 1, title: 'Backpack', price: 10, image: '' },
  { id: 2, title: 'Jacket', price: 25, image: '' },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: products }),
  );
  await page.goto('/');
});

test('adds products to the cart', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await page.getByRole('button', { name: 'Add to cart' }).last().click();

  await expect(page.getByRole('link', { name: 'Cart (2): $35.00' })).toBeVisible();
});

test('changes the quantity and removes a product', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await page.getByRole('link', { name: 'Cart' }).click();

  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByText('Total: $20.00')).toBeVisible();

  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('keeps the cart after navigation and reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).first().click();

  await page.getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('link', { name: 'Cart (1): $10.00' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('link', { name: 'Cart (1): $10.00' })).toBeVisible();
});

test('switches the theme', async ({ page }) => {
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: 'Light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
