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
  signal?: AbortSignal,
): Promise<CharactersPage> {
  const response = await fetch(`${CHARACTERS_URL}?page=${page}`, { signal });
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return (await response.json()) as CharactersPage;
}
