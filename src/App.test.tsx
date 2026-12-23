import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi, type Mock } from 'vitest';
import { currentLocation, mockFetch, renderAt } from './test/helpers';

let fetchMock: Mock<typeof fetch>;

beforeEach(() => {
  fetchMock = mockFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('layout and navigation', () => {
  it('renders the catalog page inside the layout at /?page=1', async () => {
    renderAt('/?page=1');

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders the about page inside the layout at /about without loading characters', () => {
    renderAt('/about');

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('navigates to about from the layout link', async () => {
    const user = userEvent.setup();
    renderAt('/?page=1');
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});

describe('about and 404 pages', () => {
  it('shows the author and course links on the about page', () => {
    renderAt('/about');

    expect(screen.getByRole('link', { name: 'SGudman' })).toHaveAttribute(
      'href',
      'https://github.com/SGudman',
    );
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('shows the 404 page inside the layout for an unknown address', () => {
    renderAt('/unknown/address');

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '404: Page not found' })).toBeInTheDocument();
  });

  it('returns to the catalog page 1 from the 404 page link', async () => {
    const user = userEvent.setup();
    renderAt('/unknown/address');

    await user.click(screen.getByRole('link', { name: 'Back to the catalog' }));

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(currentLocation()).toBe('/?page=1');
  });
});
