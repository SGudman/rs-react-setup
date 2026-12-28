import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useShopStore } from '../store/shopStore';
import { CartPage } from './CartPage';

beforeEach(() => {
  useShopStore.setState({ cart: [{ id: 1, title: 'Backpack', price: 10, quantity: 1 }] });
});

describe('CartPage', () => {
  it('updates the total when the quantity changes', async () => {
    render(<CartPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));

    expect(screen.getByText('Total: $10.00')).toBeInTheDocument();
  });

  it('does not allow a quantity below 1', () => {
    render(<CartPage />);

    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
  });

  it('removes a product', async () => {
    render(<CartPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByText('Backpack')).not.toBeInTheDocument();
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});
