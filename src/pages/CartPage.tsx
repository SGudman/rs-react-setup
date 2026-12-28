import { selectTotal, useShopStore } from '../store/shopStore';

export function CartPage() {
  const cart = useShopStore((state) => state.cart);
  const total = useShopStore(selectTotal);
  const changeQuantity = useShopStore((state) => state.changeQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);

  return (
    <>
      <h2>Cart</h2>
      {cart.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart">
        {cart.map((item) => (
          <li key={item.id}>
            <span className="cart-title">{item.title}</span>
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={item.quantity === 1}
              onClick={() => changeQuantity(item.id, item.quantity - 1)}
            >
              −
            </button>
            <span className="cart-quantity">{item.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQuantity(item.id, item.quantity + 1)}
            >
              +
            </button>
            <button type="button" onClick={() => removeFromCart(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p>Total: ${total.toFixed(2)}</p>
    </>
  );
}
