import { test, expect } from '@playwright/test';

const rick = { id: 1, name: 'Rick Sanchez', image: 'data:,', status: 'Alive', species: 'Human' };
const morty = { id: 2, name: 'Morty Smith', image: 'data:,', status: 'Alive', species: 'Human' };

test.beforeEach(async ({ page }) => {
  await page.route('https://rickandmortyapi.com/**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/character/1') {
      return route.fulfill({ json: rick });
    }
    const searched = url.searchParams.get('name') === 'rick';
    const character = !searched && url.searchParams.get('page') === '2' ? morty : rick;
    return route.fulfill({ json: { info: { pages: searched ? 1 : 2 }, results: [character] } });
  });
});

test('paginates the list', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL(/page=2/u);
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeHidden();
});

test('opens and closes a character', async ({ page }) => {
  await page.goto('/');
  const listLink = page.getByRole('link', { name: 'Rick Sanchez', exact: true });
  const details = page.getByRole('complementary', { name: 'Character details' });

  await listLink.click();

  await expect(details.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page).toHaveURL(/\/character\/1\?page=1$/u);
  await expect(listLink).toBeVisible();

  await details.getByRole('link', { name: 'Close' }).click();

  await expect(details).toBeHidden();
  await expect(page).toHaveURL(/\/\?page=1$/u);
});

test('searches from page 2 and returns to page 1', async ({ page }) => {
  await page.goto('/?page=2');
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search by name' }).fill('rick');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/page=1/u);
  await expect(page).toHaveURL(/search=rick/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeHidden();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
});

test('shows a 404 page with a way back', async ({ page }) => {
  await page.goto('/unknown/address');

  await expect(page.getByRole('heading', { name: '404: Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the catalog' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();
});
