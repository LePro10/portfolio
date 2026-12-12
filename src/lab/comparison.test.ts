import { describe, expect, it } from 'vitest';
import { comparison } from './comparison';

const a = { key: 'web/a', collection: 'web' };
const b = { key: 'web/b', collection: 'web' };
const c = { key: 'game/c', collection: 'game' };
const runs = [a, c, b];

describe('Vergleich im Lab', () => {
  it('wählt zwei Läufe derselben Sammlung und erhält die Reihenfolge eines Links', () => {
    expect(comparison(runs)).toEqual([a, b]);
    expect(comparison(runs, b.key, a.key)).toEqual([b, a]);
  });
  it('verwirft unbekannte, doppelte und nicht vergleichbare Läufe', () => {
    expect(comparison(runs, 'unknown')).toBeNull();
    expect(comparison(runs, a.key, 'unknown')).toBeNull();
    expect(comparison(runs, a.key, a.key)).toBeNull();
    expect(comparison(runs, a.key, c.key)).toBeNull();
    expect(comparison(runs, c.key)).toBeNull();
    expect(comparison([])).toBeNull();
  });
});
