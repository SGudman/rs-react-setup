import { NavLink } from 'react-router';
import { selectCount, selectTotal, useShopStore } from '../store/shopStore';

export function CartLink() {
  const count = useShopStore(selectCount);
  const total = useShopStore(selectTotal);

  return (
    <NavLink to="/cart">
      Cart ({count}): ${total.toFixed(2)}
    </NavLink>
  );
}
