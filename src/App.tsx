import { useEffect, useReducer, useState, type Dispatch, type SetStateAction } from 'react';
import { SearchForm, type SearchRequest } from './SearchForm';
import { fetchCurrentWeather, searchWeather, type WeatherResult } from './weatherApi';
import {
  savedLocationsReducer,
  type SavedLocation,
  type SavedLocationAction,
} from './savedLocationsReducer';

interface SearchState {
  data: WeatherResult | null;
  loading: boolean;
  error: string | null;
}

function toCelsius(temperature: number, units: SearchRequest['units']): number {
  return units === 'metric' ? temperature : ((temperature - 32) * 5) / 9;
}

function fromCelsius(temperature: number, units: SearchRequest['units']): number {
  return units === 'metric' ? temperature : (temperature * 9) / 5 + 32;
}

function WeatherDetails({ data, onSave }: { data: WeatherResult; onSave: () => void }) {
  return (
    <section aria-label="Current weather">
      <h2>
        {data.name}
        {data.country && `, ${data.country}`}
      </h2>
      <p>
        Temperature: {data.temperature} °{data.units === 'metric' ? 'C' : 'F'}
      </p>
      <button type="button" onClick={onSave}>
        Save location
      </button>
    </section>
  );
}

function refreshSavedLocation(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationAction>,
  signal: AbortSignal,
): void {
  void fetchCurrentWeather(location, location.units, signal)
    .then((weather) => {
      if (signal.aborted) return;
      dispatch({
        type: 'success',
        id: location.id,
        weather: {
          tempC: toCelsius(weather.temperature, location.units),
          code: weather.weatherCode,
          fetchedAt: weather.fetchedAt,
        },
      });
    })
    .catch((error: unknown) => {
      if (signal.aborted) return;
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      dispatch({ type: 'error', id: location.id, error: message });
    });
}

function SavedLocationCard({
  location,
  dispatch,
}: {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationAction>;
}) {
  useEffect(() => {
    if (location.status !== 'loading') return;

    const controller = new AbortController();
    refreshSavedLocation(location, dispatch, controller.signal);
    return () => controller.abort();
  }, [location, dispatch]);

  return (
    <li aria-label={`${location.name} saved weather`}>
      <h3>{location.name}</h3>
      {location.weather && (
        <p>
          Temperature: {fromCelsius(location.weather.tempC, location.units)} °
          {location.units === 'metric' ? 'C' : 'F'}
        </p>
      )}
      {location.status === 'loading' && <output>Updating weather...</output>}
      {location.status === 'error' && <p role="alert">{location.error}</p>}
      <button
        type="button"
        onClick={() => dispatch({ type: 'loading', id: location.id })}
        disabled={location.status === 'loading'}
      >
        Refresh {location.name}
      </button>
      <button type="button" onClick={() => dispatch({ type: 'remove', id: location.id })}>
        Remove {location.name}
      </button>
    </li>
  );
}

function SavedLocationsList({
  locations,
  dispatch,
}: {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationAction>;
}) {
  if (locations.length === 0) return null;

  return (
    <section aria-label="Saved locations">
      <h2>Saved locations</h2>
      <ul>
        {locations.map((location) => (
          <SavedLocationCard key={location.id} location={location} dispatch={dispatch} />
        ))}
      </ul>
    </section>
  );
}

function runWeatherSearch(
  search: SearchRequest | null,
  setSearchState: Dispatch<SetStateAction<SearchState>>,
) {
  if (!search) return;

  const controller = new AbortController();
  searchWeather(search, controller.signal)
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
}

export function App() {
  const [submittedSearch, setSubmittedSearch] = useState<SearchRequest | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    data: null,
    loading: false,
    error: null,
  });
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  useEffect(() => runWeatherSearch(submittedSearch, setSearchState), [submittedSearch]);

  function saveCurrentWeather() {
    const result = searchState.data;
    if (!result) return;

    dispatch({
      type: 'add',
      location: {
        id: crypto.randomUUID(),
        name: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        units: result.units,
        weather: {
          tempC: toCelsius(result.temperature, result.units),
          code: result.weatherCode,
          fetchedAt: result.fetchedAt,
        },
        status: 'success',
      },
    });
  }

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
      {searchState.data && <WeatherDetails data={searchState.data} onSave={saveCurrentWeather} />}
      <SavedLocationsList locations={savedLocations} dispatch={dispatch} />
    </main>
  );
}
