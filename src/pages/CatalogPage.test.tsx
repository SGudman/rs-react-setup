import { screen } from '@testing-library/react';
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
