import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchWeather } from './weatherApi';

const location = { name: 'Minsk', country: 'Belarus', latitude: 53.9, longitude: 27.56 };

function response(data: unknown, ok = true) {
  return { ok, json: () => Promise.resolve(data) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('searchWeather', () => {
  it.each([
    ['metric', 'celsius'],
    ['imperial', 'fahrenheit'],
  ] as const)('requests weather in %s units', async (units, temperatureUnit) => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response({ results: [location] }))
      .mockResolvedValueOnce(response({ current: { temperature_2m: 10, weather_code: 3 } }));
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    const result = await searchWeather({ city: ' Minsk ', units }, controller.signal);

    expect(result).toMatchObject({ ...location, temperature: 10, weatherCode: 3, units });
    expect(result.fetchedAt).toEqual(expect.any(Number));
    expect(fetchMock.mock.calls[0][1]).toEqual({ signal: controller.signal });
    expect(fetchMock.mock.calls[1][1]).toEqual({ signal: controller.signal });
    const locationUrl = new URL(fetchMock.mock.calls[0][0] as string);
    expect(locationUrl.searchParams.get('name')).toBe('Minsk');
    expect(locationUrl.searchParams.get('count')).toBe('1');
    const weatherUrl = new URL(fetchMock.mock.calls[1][0] as string);
    expect(weatherUrl.searchParams.get('latitude')).toBe('53.9');
    expect(weatherUrl.searchParams.get('longitude')).toBe('27.56');
    expect(weatherUrl.searchParams.get('temperature_unit')).toBe(temperatureUnit);
    expect(weatherUrl.searchParams.get('current')).toBe('temperature_2m,weather_code');
  });
});

describe('searchWeather errors', () => {
  it('reports a missing city without requesting weather', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response({}));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      searchWeather({ city: 'Missing', units: 'metric' }, new AbortController().signal),
    ).rejects.toThrow('No matching city was found');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports a service failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({}, false)));

    await expect(
      searchWeather({ city: 'Minsk', units: 'metric' }, new AbortController().signal),
    ).rejects.toThrow('weather service is unavailable');
  });
});

describe('searchWeather network errors', () => {
  it('replaces a raw network error while searching for a city', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(
      searchWeather({ city: 'Minsk', units: 'metric' }, new AbortController().signal),
    ).rejects.toThrow('weather service is unavailable');
  });

  it('replaces a raw network error while fetching weather', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(response({ results: [location] }))
        .mockRejectedValueOnce(new TypeError('Failed to fetch')),
    );

    await expect(
      searchWeather({ city: 'Minsk', units: 'metric' }, new AbortController().signal),
    ).rejects.toThrow('weather service is unavailable');
  });
});

describe('searchWeather input errors', () => {
  it('does not request an empty city', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      searchWeather({ city: ' ', units: 'metric' }, new AbortController().signal),
    ).rejects.toThrow('Enter a city name');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
