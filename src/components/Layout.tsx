import { NavLink, Outlet } from 'react-router';
import { CartLink } from './CartLink';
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
        <div className="header-right">
          <CartLink />
          <ThemeToggle />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
