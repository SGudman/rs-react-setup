import { Link, useSearchParams } from 'react-router';
import { withPage } from '../utils/withPage';

export function Pagination({ page, pages }: { page: number; pages: number }) {
  const [searchParams] = useSearchParams();

  return (
    <nav aria-label="Pagination">
      {page > 1 ? (
        <Link to={{ search: withPage(searchParams, page - 1) }}>Previous</Link>
      ) : (
        <span>Previous</span>
      )}{' '}
      <span>
        Page {page} of {pages}
      </span>{' '}
      {page < pages ? (
        <Link to={{ search: withPage(searchParams, page + 1) }}>Next</Link>
      ) : (
        <span>Next</span>
      )}
    </nav>
  );
}
