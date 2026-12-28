import { useShopStore } from '../store/shopStore';

export function Cart() {
  const cart = useShopStore((state) => state.cart);
  const changeQuantity = useShopStore((state) => state.changeQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="cart">
      <h2>Cart</h2>
      <ul>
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
      <p>Items: {count}</p>
      <p>Total: ${total.toFixed(2)}</p>
    </section>
  );
}
