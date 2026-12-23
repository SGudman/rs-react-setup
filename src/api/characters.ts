const CHARACTERS_URL = 'https://rickandmortyapi.com/api/character';

export interface Character {
  id: number;
  name: string;
  image: string;
  status: string;
  species: string;
}

export interface CharactersPage {
  info: {
    pages: number;
  };
  results: Character[];
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchCharactersPage(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersPage> {
  const query = new URLSearchParams({ page: String(page) });
  if (search) {
    query.set('name', search);
  }
  const response = await fetch(`${CHARACTERS_URL}?${query.toString()}`, { signal });
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return (await response.json()) as CharactersPage;
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${CHARACTERS_URL}/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return (await response.json()) as Character;
}
