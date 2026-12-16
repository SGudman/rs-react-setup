import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { fetchCurrentWeather, searchWeather } from './weatherApi';

vi.mock('./weatherApi', () => ({ searchWeather: vi.fn(), fetchCurrentWeather: vi.fn() }));

afterEach(() => vi.resetAllMocks());

type WeatherResult = Awaited<ReturnType<typeof searchWeather>>;

function weatherResult(
  name: string,
  temperature = 10,
  units: 'metric' | 'imperial' = 'metric',
): WeatherResult {
  return {
    name,
    latitude: name === 'London' ? 51.5 : 53.9,
    longitude: name === 'London' ? -0.12 : 27.56,
    temperature,
    weatherCode: 3,
    fetchedAt: 123,
    units,
  };
}

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('Initial rendering', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});

describe('Weather search', () => {
  it('shows loading and then the weather for the submitted city', async () => {
    const user = userEvent.setup();
    let resolveWeather!: (value: Awaited<ReturnType<typeof searchWeather>>) => void;
    vi.mocked(searchWeather).mockReturnValue(
      new Promise((resolve) => {
        resolveWeather = resolve;
      }),
    );
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
    expect(searchWeather).toHaveBeenCalledWith(
      { city: 'Minsk', units: 'metric' },
      expect.any(AbortSignal),
    );

    resolveWeather({
      name: 'Minsk',
      country: 'Belarus',
      latitude: 53.9,
      longitude: 27.56,
      temperature: 10,
      weatherCode: 3,
      fetchedAt: 123,
      units: 'metric',
    });
    expect(await screen.findByRole('heading', { name: 'Minsk, Belarus' })).toBeInTheDocument();
    expect(screen.getByText('Temperature: 10 °C')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('Save result', () => {
  it('saves the current result and removes it from the list', async () => {
    const user = userEvent.setup();
    vi.mocked(searchWeather).mockResolvedValue(weatherResult('Minsk'));
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await screen.findByRole('heading', { name: 'Minsk' });
    await user.click(screen.getByRole('button', { name: /save location/iu }));

    const savedList = screen.getByRole('region', { name: 'Saved locations' });
    const savedCity = within(savedList).getByRole('listitem', { name: 'Minsk saved weather' });
    expect(within(savedCity).getByText('Temperature: 10 °C')).toBeInTheDocument();
    await user.click(within(savedCity).getByRole('button', { name: /remove minsk/iu }));
    expect(screen.queryByRole('region', { name: 'Saved locations' })).not.toBeInTheDocument();
  });
});

describe('Imperial save', () => {
  it('stores an imperial search as Celsius and displays it in Fahrenheit', async () => {
    const user = userEvent.setup();
    vi.mocked(searchWeather).mockResolvedValue(weatherResult('New York', 50, 'imperial'));
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'New York');
    await user.selectOptions(screen.getByRole('combobox', { name: /units/iu }), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await screen.findByRole('heading', { name: 'New York' });
    await user.click(screen.getByRole('button', { name: /save location/iu }));

    const savedCity = within(screen.getByRole('region', { name: 'Saved locations' })).getByRole(
      'listitem',
      { name: 'New York saved weather' },
    );
    expect(within(savedCity).getByText('Temperature: 50 °F')).toBeInTheDocument();
  });
});

describe('Search cancellation', () => {
  it('aborts an old search and ignores its late result', async () => {
    const user = userEvent.setup();
    const pending: Array<{
      signal: AbortSignal;
      resolve: (value: WeatherResult) => void;
    }> = [];
    vi.mocked(searchWeather).mockImplementation(
      (_search, signal) =>
        new Promise((resolve) => {
          pending.push({ signal, resolve });
        }),
    );
    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city/iu });

    await user.type(cityInput, 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    const firstSearch = pending[0];

    await user.clear(cityInput);
    await user.type(cityInput, 'London');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(firstSearch.signal.aborted).toBe(true);
    expect(pending).toHaveLength(2);

    pending[1].resolve(weatherResult('London'));
    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
    await act(async () => {
      pending[0].resolve(weatherResult('Minsk'));
      await Promise.resolve();
    });
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Minsk' })).not.toBeInTheDocument();
  });
});

describe('Saved-location refresh', () => {
  it('updates only the selected city and shows its loading state', async () => {
    const user = userEvent.setup();
    vi.mocked(searchWeather)
      .mockResolvedValueOnce(weatherResult('Minsk'))
      .mockResolvedValueOnce(weatherResult('London', 50, 'imperial'));
    let resolveRefresh!: (value: Awaited<ReturnType<typeof fetchCurrentWeather>>) => void;
    vi.mocked(fetchCurrentWeather).mockReturnValue(
      new Promise((resolve) => {
        resolveRefresh = resolve;
      }),
    );
    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city/iu });
    const searchButton = screen.getByRole('button', { name: /search/iu });

    await user.type(cityInput, 'Minsk');
    await user.click(searchButton);
    await screen.findByRole('heading', { name: 'Minsk' });
    await user.click(screen.getByRole('button', { name: /save location/iu }));
    await user.clear(cityInput);
    await user.type(cityInput, 'London');
    await user.selectOptions(screen.getByRole('combobox', { name: /units/iu }), 'imperial');
    await user.click(searchButton);
    await screen.findByRole('heading', { name: 'London' });
    await user.click(screen.getByRole('button', { name: /save location/iu }));

    const savedList = screen.getByRole('region', { name: 'Saved locations' });
    const minsk = within(savedList).getByRole('listitem', { name: 'Minsk saved weather' });
    const london = within(savedList).getByRole('listitem', { name: 'London saved weather' });
    await user.click(within(minsk).getByRole('button', { name: /refresh minsk/iu }));

    expect(within(minsk).getByRole('status')).toHaveTextContent(/updating/iu);
    expect(within(london).queryByRole('status')).not.toBeInTheDocument();
    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      expect.objectContaining({ latitude: 53.9, longitude: 27.56 }),
      'metric',
      expect.any(AbortSignal),
    );

    await act(async () => {
      resolveRefresh({ temperature: 12, weatherCode: 61, fetchedAt: 456 });
      await Promise.resolve();
    });
    await waitFor(() => expect(within(minsk).getByText('Temperature: 12 °C')).toBeInTheDocument());
    expect(within(london).getByText('Temperature: 50 °F')).toBeInTheDocument();
  });
});

describe('Saved-location errors', () => {
  it('shows a friendly message when a saved-city refresh fails', async () => {
    const user = userEvent.setup();
    vi.mocked(searchWeather).mockResolvedValue(weatherResult('Minsk'));
    vi.mocked(fetchCurrentWeather).mockRejectedValue(
      new Error('The weather service is unavailable. Please try again.'),
    );
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await screen.findByRole('heading', { name: 'Minsk' });
    await user.click(screen.getByRole('button', { name: /save location/iu }));
    const savedCity = within(screen.getByRole('region', { name: 'Saved locations' })).getByRole(
      'listitem',
      { name: 'Minsk saved weather' },
    );

    await user.click(within(savedCity).getByRole('button', { name: /refresh minsk/iu }));
    expect(await within(savedCity).findByRole('alert')).toHaveTextContent(
      'The weather service is unavailable. Please try again.',
    );
  });
});

describe('Unmount cleanup', () => {
  it('aborts the search when the component unmounts', async () => {
    const user = userEvent.setup();
    let signal: AbortSignal | undefined;
    let resolveSearch: ((value: WeatherResult) => void) | undefined;
    vi.mocked(searchWeather).mockImplementation((_search, requestSignal) => {
      signal = requestSignal;
      return new Promise((resolve) => {
        resolveSearch = resolve;
      });
    });
    const { unmount } = render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    unmount();

    expect(signal?.aborted).toBe(true);
    await act(async () => {
      resolveSearch?.(weatherResult('Minsk'));
      await Promise.resolve();
    });
  });
});

describe('Search errors', () => {
  it('shows an error when the search fails', async () => {
    const user = userEvent.setup();
    vi.mocked(searchWeather).mockRejectedValue(new Error('No matching city was found.'));
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Unknown');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No matching city was found.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
