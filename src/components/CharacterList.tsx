import { Link, useLocation } from 'react-router';
import type { Character } from '../api/characters';

export function CharacterList({ characters }: { characters: Character[] }) {
  const { search } = useLocation();

  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <article>
            <img src={character.image} alt="" width={120} />
            <h2>
              <Link to={{ pathname: `/character/${character.id}`, search }}>{character.name}</Link>
            </h2>
            <p>
              {character.status} · {character.species}
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
