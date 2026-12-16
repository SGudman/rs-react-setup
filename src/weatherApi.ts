import type { SearchRequest } from './SearchForm';

export interface WeatherResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  units: SearchRequest['units'];
}

interface Location {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: Location[];
}

interface ForecastResponse {
  current?: {
    temperature_2m?: number;
  };
}

async function searchCity(name: string, signal: AbortSignal): Promise<Location> {
  const city = name.trim();
  if (!city) {
    throw new Error('Enter a city name.');
  }

  const locationParams = new URLSearchParams({ name: city, count: '1' });
  const locationResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${locationParams}`,
    { signal },
  );
  if (!locationResponse.ok) {
    throw new Error('The weather service is unavailable. Please try again.');
  }

  const locations = (await locationResponse.json()) as GeocodingResponse;
  const location = locations.results?.[0];
  if (!location) {
    throw new Error('No matching city was found. Check the spelling and try again.');
  }

  return location;
}

async function fetchCurrentWeather(
  location: Location,
  units: SearchRequest['units'],
  signal: AbortSignal,
): Promise<number> {
  const weatherParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });
  const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, {
    signal,
  });
  if (!weatherResponse.ok) {
    throw new Error('The weather service is unavailable. Please try again.');
  }

  const weather = (await weatherResponse.json()) as ForecastResponse;
  if (typeof weather.current?.temperature_2m !== 'number') {
    throw new TypeError('The weather service is unavailable. Please try again.');
  }

  return weather.current.temperature_2m;
}

export async function searchWeather(
  search: SearchRequest,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const location = await searchCity(search.city, signal);
  const temperature = await fetchCurrentWeather(location, search.units, signal);

  return { ...location, temperature, units: search.units };
}
