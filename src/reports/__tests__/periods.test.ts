import { describe, expect, it } from 'vitest';
import { parseRange, resolveBounds, previousBounds } from '../periods';

const TODAY = '2026-06-17';

describe('report periods', () => {
  it('defaults unknown range to monthly', () => {
    expect(parseRange(undefined)).toBe('monthly');
    expect(parseRange('bogus')).toBe('monthly');
    expect(parseRange('weekly')).toBe('weekly');
  });

  it('weekly is the trailing 7 days inclusive', () => {
    expect(resolveBounds('weekly', TODAY)).toEqual({ from: '2026-06-11', to: '2026-06-17' });
  });

  it('monthly is the full calendar month', () => {
    expect(resolveBounds('monthly', TODAY)).toEqual({ from: '2026-06-01', to: '2026-06-30' });
  });

  it('quarterly snaps to the containing calendar quarter (Q2)', () => {
    expect(resolveBounds('quarterly', TODAY)).toEqual({ from: '2026-04-01', to: '2026-06-30' });
  });

  it('yearly is the whole calendar year', () => {
    expect(resolveBounds('yearly', TODAY)).toEqual({ from: '2026-01-01', to: '2026-12-31' });
  });

  it('custom honors provided bounds and corrects inversion', () => {
    expect(resolveBounds('custom', TODAY, { from: '2026-03-01', to: '2026-03-31' })).toEqual({ from: '2026-03-01', to: '2026-03-31' });
    expect(resolveBounds('custom', TODAY, { from: '2026-03-31', to: '2026-03-01' })).toEqual({ from: '2026-03-01', to: '2026-03-31' });
  });

  it('previous window is equal length immediately before', () => {
    expect(previousBounds({ from: '2026-06-01', to: '2026-06-30' })).toEqual({ from: '2026-05-02', to: '2026-05-31' });
    expect(previousBounds({ from: '2026-06-11', to: '2026-06-17' })).toEqual({ from: '2026-06-04', to: '2026-06-10' });
  });
});
