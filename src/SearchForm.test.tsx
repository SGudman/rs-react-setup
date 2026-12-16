import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('starts with metric units and lets the user select imperial units', async () => {
    const user = userEvent.setup();
    render(<SearchForm />);

    const unitsSelector = screen.getByRole('combobox', { name: 'Units' });

    expect(unitsSelector).toHaveValue('metric');
    expect(screen.getByRole('option', { name: 'Metric (°C)' })).toHaveValue('metric');
    expect(screen.getByRole('option', { name: 'Imperial (°F)' })).toHaveValue('imperial');

    await user.selectOptions(unitsSelector, 'imperial');

    expect(unitsSelector).toHaveValue('imperial');
  });

  it('prevents the browser default when the form is submitted', () => {
    render(<SearchForm />);

    const form = screen.getByLabelText('City').closest('form');
    if (!form) {
      throw new Error('City input is not inside a form');
    }

    const submitEvent = createEvent.submit(form);
    fireEvent(form, submitEvent);

    expect(submitEvent.defaultPrevented).toBe(true);
  });
});
