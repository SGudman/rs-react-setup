import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi, type Mock } from 'vitest';
import { currentLocation, jsonResponse, mockFetch, renderAt } from '../test/helpers';

let fetchMock: Mock<typeof fetch>;

beforeEach(() => {
  fetchMock = mockFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function detail() {
  return within(screen.getByRole('complementary', { name: 'Character details' }));
}

describe('character details', () => {
  it('opens beside the list on click', async () => {
    const user = userEvent.setup();
    renderAt('/?page=2&search=rick');

    await user.click(await screen.findByRole('link', { name: 'Rick Sanchez' }));

    expect(await detail().findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(currentLocation()).toBe('/character/1?page=2&search=rick');
  });

  it('shows loading and adds page=1 on a direct visit', () => {
    renderAt('/character/1');

    expect(screen.getByText('Loading character…')).toBeInTheDocument();
    expect(currentLocation()).toBe('/character/1?page=1');
  });

  it('closes with the Close link', async () => {
    const user = userEvent.setup();
    renderAt('/character/1?page=2&search=rick');

    await user.click(screen.getByRole('link', { name: 'Close' }));

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=2&search=rick');
  });

  it('stays open when the page changes', async () => {
    const user = userEvent.setup();
    renderAt('/character/1?page=1');

    await user.click(await screen.findByRole('link', { name: 'Next' }));

    expect(currentLocation()).toBe('/character/1?page=2');
    expect(screen.getByRole('complementary')).toBeInTheDocument();
  });
});

describe('character details errors', () => {
  it('says when the character does not exist', async () => {
    const respond = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((input, init) =>
      String(input).endsWith('/character/999')
        ? Promise.resolve(jsonResponse(null, 404))
        : respond(input, init),
    );

    renderAt('/character/999?page=1');

    expect(await detail().findByRole('alert')).toHaveTextContent('Character not found.');
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
  });
});
