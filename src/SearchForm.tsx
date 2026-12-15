import { useState } from 'react';

export function SearchForm() {
  const [city, setCity] = useState('');

  return (
    <form>
      <label htmlFor="city">City</label>
      <input
        id="city"
        name="city"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
      />
      <button type="button">Search</button>
    </form>
  );
}
