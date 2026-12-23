import { render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { vi } from 'vitest';
import { App } from '../App';

export const CHARACTERS_URL = 'https://rickandmortyapi.com/api/character';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  status: 'Alive',
  species: 'Human',
};
const morty = {
  id: 2,
  name: 'Morty Smith',
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  status: 'Alive',
  species: 'Human',
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export function mockFetch() {
  const fetchMock = vi.fn<typeof fetch>((input) => {
    const isOneCharacter = /\/character\/\d+$/u.test(String(input));
    const body = isOneCharacter ? rick : { info: { pages: 42 }, results: [rick, morty] };
    return Promise.resolve(jsonResponse(body));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

export function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

export function currentLocation(): string | null {
  return screen.getByTestId('location').textContent;
}
