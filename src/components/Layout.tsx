import { NavLink, Outlet } from 'react-router';
import '../styles.css';

export function Layout() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <NavLink to="/?page=1">Catalog</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
