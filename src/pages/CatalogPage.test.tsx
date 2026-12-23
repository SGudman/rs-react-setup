import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi, type Mock } from 'vitest';
import {
  CHARACTERS_URL,
  currentLocation,
  jsonResponse,
  mockFetch,
  renderAt,
} from '../test/helpers';

let fetchMock: Mock<typeof fetch>;

beforeEach(() => {
  fetchMock = mockFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('catalog page', () => {
  it('loads the list for ?page=2 and requests that page', async () => {
    renderAt('/?page=2');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(`${CHARACTERS_URL}?page=2`, expect.anything());
  });

  it('turns / into /?page=1', async () => {
    renderAt('/');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=1');
  });

  it('turns an invalid page into page=1', async () => {
    renderAt('/?page=abc');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=1');
  });

  it('shows a loading message', () => {
    renderAt('/?page=1');

    expect(screen.getByText('Loading characters…')).toBeInTheDocument();
  });

  it('shows an error when the request fails', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, 500));

    renderAt('/?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load characters.');
  });
});

describe('catalog pagination', () => {
  it('moves with Next and Previous', async () => {
    const user = userEvent.setup();
    renderAt('/?page=1');

    await user.click(await screen.findByRole('link', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 42')).toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=2');

    await user.click(screen.getByRole('link', { name: 'Previous' }));
    expect(await screen.findByText('Page 1 of 42')).toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=1');
  });

  it('keeps the search parameter when changing the page', async () => {
    const user = userEvent.setup();
    renderAt('/?search=rick&page=1');

    await user.click(await screen.findByRole('link', { name: 'Next' }));

    expect(currentLocation()).toBe('/?search=rick&page=2');
  });
});

describe('catalog search', () => {
  it('searches from page 2 and resets to page 1', async () => {
    const user = userEvent.setup();
    renderAt('/?page=2');

    await user.type(screen.getByRole('searchbox', { name: 'Search by name' }), 'rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(currentLocation()).toBe('/?page=1&search=rick');
    expect(fetchMock).toHaveBeenLastCalledWith(
      `${CHARACTERS_URL}?page=1&name=rick`,
      expect.anything(),
    );
  });

  it('fills the field from the URL', () => {
    renderAt('/?page=1&search=rick');

    expect(screen.getByRole('searchbox')).toHaveValue('rick');
  });

  it('says when nothing was found', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, 404));

    renderAt('/?page=1&search=nobody');

    expect(await screen.findByRole('alert')).toHaveTextContent('No characters found.');
  });
});
