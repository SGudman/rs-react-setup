import type { SubmitEvent } from 'react';
import { useSearchParams } from 'react-router';

export function SearchForm() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('search')).trim();
    const next = new URLSearchParams(searchParams);
    next.set('page', '1');
    if (text) {
      next.set('search', text);
    } else {
      next.delete('search');
    }
    setSearchParams(next);
  }

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <label>
          Search by name <input key={search} type="search" name="search" defaultValue={search} />
        </label>{' '}
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
