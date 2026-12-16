import { useState } from 'react';
import { SearchForm, type SearchRequest } from './SearchForm';

export function App() {
  const [, setSubmittedSearch] = useState<SearchRequest | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchForm onSearch={setSubmittedSearch} />
    </main>
  );
}
