import { NavLink, Outlet } from 'react-router';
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
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
