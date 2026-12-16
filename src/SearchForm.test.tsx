import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('starts with metric units and lets the user select imperial units', async () => {
    const user = userEvent.setup();
    render(<SearchForm onSearch={vi.fn()} />);

    const unitsSelector = screen.getByRole('combobox', { name: 'Units' });

    expect(unitsSelector).toHaveValue('metric');
    expect(screen.getByRole('option', { name: 'Metric (°C)' })).toHaveValue('metric');
    expect(screen.getByRole('option', { name: 'Imperial (°F)' })).toHaveValue('imperial');

    await user.selectOptions(unitsSelector, 'imperial');

    expect(unitsSelector).toHaveValue('imperial');
  });

  it('passes the submitted city and units to its callback', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchForm onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'City' }), 'Minsk');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith({ city: 'Minsk', units: 'imperial' });
  });

  it('prevents the browser default when the form is submitted', () => {
    render(<SearchForm onSearch={vi.fn()} />);

    const form = screen.getByLabelText('City').closest('form');
    if (!form) {
      throw new Error('City input is not inside a form');
    }

    const submitEvent = createEvent.submit(form);
    fireEvent(form, submitEvent);

    expect(submitEvent.defaultPrevented).toBe(true);
  });
});
