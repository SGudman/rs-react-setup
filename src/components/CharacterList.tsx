import type { Character } from '../api/characters';

export function CharacterList({ characters }: { characters: Character[] }) {
  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <article>
            <img src={character.image} alt="" width={120} />
            <h2>{character.name}</h2>
            <p>
              {character.status} · {character.species}
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
