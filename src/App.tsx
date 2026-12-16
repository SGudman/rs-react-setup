import { useEffect, useState } from 'react';
import { SearchForm, type SearchRequest } from './SearchForm';
import { searchWeather, type WeatherResult } from './weatherApi';

interface SearchState {
  data: WeatherResult | null;
  loading: boolean;
  error: string | null;
}

function WeatherDetails({ data }: { data: WeatherResult }) {
  return (
    <section aria-label="Current weather">
      <h2>
        {data.name}
        {data.country && `, ${data.country}`}
      </h2>
      <p>
        Temperature: {data.temperature} °{data.units === 'metric' ? 'C' : 'F'}
      </p>
    </section>
  );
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

    const controller = new AbortController();
    searchWeather(submittedSearch, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSearchState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setSearchState({ data: null, loading: false, error: message });
      });

    return () => controller.abort();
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
      {searchState.data && <WeatherDetails data={searchState.data} />}
    </main>
  );
}
