import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { searchWeather } from './weatherApi';

vi.mock('./weatherApi', () => ({ searchWeather: vi.fn() }));

afterEach(() => vi.resetAllMocks());

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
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
    expect(searchWeather).toHaveBeenCalledWith({ city: 'Minsk', units: 'metric' });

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
