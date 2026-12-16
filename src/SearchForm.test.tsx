import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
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
