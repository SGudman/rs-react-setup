import { describe, expect, it } from 'vitest';
import { savedLocationsReducer, type SavedLocation } from './savedLocationsReducer';

const minsk: SavedLocation = {
  id: 'minsk',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'idle',
};
const london: SavedLocation = {
  id: 'london',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'imperial',
  status: 'idle',
};

describe('savedLocationsReducer', () => {
  it('adds and removes locations without changing the original list', () => {
    const original = [minsk];
    const added = savedLocationsReducer(original, { type: 'add', location: london });
    expect(added).toEqual([minsk, london]);
    expect(original).toEqual([minsk]);
    expect(savedLocationsReducer(added, { type: 'remove', id: 'minsk' })).toEqual([london]);
  });

  it('updates only the selected location through loading and success', () => {
    const initial = [minsk, london];
    const loading = savedLocationsReducer(initial, { type: 'loading', id: 'minsk' });
    const weather = { tempC: 10, code: 3, fetchedAt: 123 };
    const success = savedLocationsReducer(loading, { type: 'success', id: 'minsk', weather });
    expect(loading[0].status).toBe('loading');
    expect(success[0]).toMatchObject({ status: 'success', weather });
    expect(success[1]).toEqual(london);
    expect(initial[0].status).toBe('idle');
  });

  it('records an error and clears it when retrying', () => {
    const failed = savedLocationsReducer([minsk], {
      type: 'error',
      id: 'minsk',
      error: 'Unavailable',
    });
    expect(failed[0]).toMatchObject({ status: 'error', error: 'Unavailable' });
    const retry = savedLocationsReducer(failed, { type: 'loading', id: 'minsk' });
    expect(retry[0].status).toBe('loading');
    expect(retry[0].error).toBeUndefined();
  });
});
