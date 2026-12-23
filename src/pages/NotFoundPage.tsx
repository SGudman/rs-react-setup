import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section>
      <h1>404: Page not found</h1>
      <p>
        The page you are looking for does not exist. <Link to="/">Back to the catalog</Link>
      </p>
    </section>
  );
}
