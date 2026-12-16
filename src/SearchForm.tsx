import { useState } from 'react';

export interface SearchRequest {
  city: string;
  units: 'metric' | 'imperial';
}

interface SearchFormProps {
  onSearch: (request: SearchRequest) => void;
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch({ city, units });
      }}
    >
      <label htmlFor="city">City</label>
      <input
        id="city"
        name="city"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
      />
      <label htmlFor="units">Units</label>
      <select
        id="units"
        name="units"
        value={units}
        onChange={(event) => setUnits(event.target.value as 'metric' | 'imperial')}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}
