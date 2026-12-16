import { useEffect, useState } from 'react';
import { SearchForm, type SearchRequest } from './SearchForm';
import { searchWeather, type WeatherResult } from './weatherApi';

interface SearchState {
  data: WeatherResult | null;
  loading: boolean;
  error: string | null;
}

export function App() {
  const [submittedSearch, setSubmittedSearch] = useState<SearchRequest | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!submittedSearch) return;

    searchWeather(submittedSearch)
      .then((data) => setSearchState({ data, loading: false, error: null }))
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setSearchState({ data: null, loading: false, error: message });
      });
  }, [submittedSearch]);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchForm
        onSearch={(search) => {
          setSearchState({ data: null, loading: true, error: null });
          setSubmittedSearch(search);
        }}
      />
      {searchState.loading && <output>Loading weather...</output>}
      {searchState.error && <p role="alert">{searchState.error}</p>}
      {searchState.data && (
        <section aria-label="Current weather">
          <h2>
            {searchState.data.name}
            {searchState.data.country && `, ${searchState.data.country}`}
          </h2>
          <p>
            Temperature: {searchState.data.temperature} °
            {searchState.data.units === 'metric' ? 'C' : 'F'}
          </p>
        </section>
      )}
    </main>
  );
}
