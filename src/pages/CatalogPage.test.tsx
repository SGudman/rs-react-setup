import { render, screen } from '@testing-library/react';
import { useShopStore } from '../store/shopStore';
import { CatalogPage } from './CatalogPage';

const backpack = { id: 1, title: 'Backpack', price: 109.95, image: 'backpack.jpg' };

beforeEach(() => {
  useShopStore.setState(useShopStore.getInitialState());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CatalogPage', () => {
  it('shows loading, then the products', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([backpack])));
    render(<CatalogPage />);

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('shows an error when the request fails', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(null, { status: 500 })));
    render(<CatalogPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load products.');
  });
});
