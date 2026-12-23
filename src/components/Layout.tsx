import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header>
        <nav>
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
