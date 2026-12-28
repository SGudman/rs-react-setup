import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useShopStore } from '../store/shopStore';
import { Cart } from './Cart';

beforeEach(() => {
  useShopStore.setState({ cart: [{ id: 1, title: 'Backpack', price: 10, quantity: 1 }] });
});

describe('Cart', () => {
  it('updates the count and the total when the quantity changes', async () => {
    render(<Cart />);

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));

    expect(screen.getByText('Items: 1')).toBeInTheDocument();
  });

  it('does not allow a quantity below 1', () => {
    render(<Cart />);

    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
  });

  it('removes a product', async () => {
    render(<Cart />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByText('Backpack')).not.toBeInTheDocument();
    expect(screen.getByText('Items: 0')).toBeInTheDocument();
  });
});
