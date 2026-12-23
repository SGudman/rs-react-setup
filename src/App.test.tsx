import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('renders the catalog page inside the layout at /', () => {
    renderAt('/');

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'About' })).not.toBeInTheDocument();
  });

  it('renders the about page inside the layout at /about', () => {
    renderAt('/about');

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Catalog' })).not.toBeInTheDocument();
  });

  it('navigates to about from the layout link', async () => {
    const user = userEvent.setup();
    renderAt('/');

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('shows the author and course links on the about page', () => {
    renderAt('/about');

    expect(screen.getByRole('link', { name: 'SGudman' })).toHaveAttribute(
      'href',
      'https://github.com/SGudman',
    );
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('shows the 404 page inside the layout for an unknown address', () => {
    renderAt('/unknown/address');

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '404: Page not found' })).toBeInTheDocument();
  });

  it('returns to the catalog from the 404 page link', async () => {
    const user = userEvent.setup();
    renderAt('/unknown/address');

    await user.click(screen.getByRole('link', { name: 'Back to the catalog' }));

    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '404: Page not found' })).not.toBeInTheDocument();
  });
});
