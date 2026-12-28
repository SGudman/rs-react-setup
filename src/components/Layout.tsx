import { NavLink, Outlet } from 'react-router';
import { Cart } from './Cart';
import { ThemeToggle } from './ThemeToggle';
import '../styles.css';

export function Layout() {
  return (
    <>
      <header>
        <h1>Mini-shop</h1>
        <nav>
          <NavLink to="/">Catalog</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <ThemeToggle />
      </header>
      <Cart />
      <main>
        <Outlet />
      </main>
    </>
  );
}
