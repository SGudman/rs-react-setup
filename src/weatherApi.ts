import type { SearchRequest } from './SearchForm';

export interface WeatherResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  weatherCode: number;
  fetchedAt: number;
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
    weather_code?: number;
  };
}

export interface WeatherReading {
  temperature: number;
  weatherCode: number;
  fetchedAt: number;
}

async function fetchResponse(url: string, signal: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error('The weather service is unavailable. Please try again.', { cause: error });
  }
}

async function searchCity(name: string, signal: AbortSignal): Promise<Location> {
  const city = name.trim();
  if (!city) {
    throw new Error('Enter a city name.');
  }

  const locationParams = new URLSearchParams({ name: city, count: '1' });
  const locationResponse = await fetchResponse(
    `https://geocoding-api.open-meteo.com/v1/search?${locationParams}`,
    signal,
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

export async function fetchCurrentWeather(
  location: Pick<Location, 'latitude' | 'longitude'>,
  units: SearchRequest['units'],
  signal: AbortSignal,
): Promise<WeatherReading> {
  const weatherParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });
  const weatherResponse = await fetchResponse(
    `https://api.open-meteo.com/v1/forecast?${weatherParams}`,
    signal,
  );
  if (!weatherResponse.ok) {
    throw new Error('The weather service is unavailable. Please try again.');
  }

  const weather = (await weatherResponse.json()) as ForecastResponse;
  if (
    typeof weather.current?.temperature_2m !== 'number' ||
    typeof weather.current.weather_code !== 'number'
  ) {
    throw new TypeError('The weather service is unavailable. Please try again.');
  }

  return {
    temperature: weather.current.temperature_2m,
    weatherCode: weather.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function searchWeather(
  search: SearchRequest,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const location = await searchCity(search.city, signal);
  const weather = await fetchCurrentWeather(location, search.units, signal);

  return { ...location, ...weather, units: search.units };
}
