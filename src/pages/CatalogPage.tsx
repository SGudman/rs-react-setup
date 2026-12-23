import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { ApiError, fetchCharactersPage, type Character } from '../api/characters';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { withPage } from '../utils/withPage';

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; characters: Character[]; pages: number }
  | { status: 'error'; message: string };

function parsePage(value: string | null): number | null {
  if (value === null || !/^\d+$/u.test(value)) {
    return null;
  }
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

function errorMessage(error: unknown, page: number): string {
  if (error instanceof ApiError && error.status === 404) {
    return `Page ${page} does not exist.`;
  }
  return 'Could not load characters. Please try again later.';
}

function CharactersSection({ page }: { page: number }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchCharactersPage(page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', characters: data.results, pages: data.info.pages });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: errorMessage(error, page) });
        }
      });
    return () => {
      controller.abort();
    };
  }, [page]);

  if (state.status === 'loading') {
    return <p>Loading characters…</p>;
  }
  if (state.status === 'error') {
    return <p role="alert">{state.message}</p>;
  }
  return (
    <>
      <CharacterList characters={state.characters} />
      <Pagination page={page} pages={state.pages} />
    </>
  );
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));

  return (
    <section>
      <h1>Catalog</h1>
      {page === null ? (
        <Navigate replace to={{ search: withPage(searchParams, 1) }} />
      ) : (
        <CharactersSection key={page} page={page} />
      )}
    </section>
  );
}
