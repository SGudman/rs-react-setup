import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { ApiError, fetchCharacter, type Character } from '../api/characters';

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; character: Character }
  | { status: 'error'; message: string };

function errorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 404) {
    return 'Character not found.';
  }
  return 'Could not load the character. Please try again later.';
}

function CharacterInfo({ id }: { id: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchCharacter(id, controller.signal)
      .then((character) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', character });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: errorMessage(error) });
        }
      });
    return () => {
      controller.abort();
    };
  }, [id]);

  if (state.status === 'loading') {
    return <p>Loading character…</p>;
  }
  if (state.status === 'error') {
    return <p role="alert">{state.message}</p>;
  }
  const { image, name, status, species } = state.character;
  return (
    <>
      <img src={image} alt="" width={240} />
      <h2>{name}</h2>
      <p>
        {status} · {species}
      </p>
    </>
  );
}

export function CharacterDetail() {
  const { id = '' } = useParams();
  const { search } = useLocation();

  return (
    <aside className="character-detail" aria-label="Character details">
      <Link to={{ pathname: '/', search }}>Close</Link>
      <CharacterInfo key={id} id={id} />
    </aside>
  );
}
