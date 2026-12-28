import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { useShopStore } from './store/shopStore';

beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json([])));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('opens About and goes back to the catalog', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Catalog' }));
    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();
  });

  it('shows the count and the total in the header and opens the cart', async () => {
    useShopStore.setState({ cart: [{ id: 1, title: 'Backpack', price: 10, quantity: 2 }] });
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Cart (2): $20.00' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByText('Backpack')).toBeInTheDocument();
  });
});
