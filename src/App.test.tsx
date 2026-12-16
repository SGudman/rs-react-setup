import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { searchWeather } from './weatherApi';

vi.mock('./weatherApi', () => ({ searchWeather: vi.fn() }));

afterEach(() => vi.resetAllMocks());

type WeatherResult = Awaited<ReturnType<typeof searchWeather>>;

function weatherResult(name: string): WeatherResult {
  return { name, latitude: 0, longitude: 0, temperature: 10, units: 'metric' };
}

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('Weather search', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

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
      units: 'metric',
    });
    expect(await screen.findByRole('heading', { name: 'Minsk, Belarus' })).toBeInTheDocument();
    expect(screen.getByText('Temperature: 10 °C')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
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
