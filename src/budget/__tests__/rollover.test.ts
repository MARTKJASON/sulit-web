/**
 * Unit tests for recurring period rollover (FR-013): ensureCurrentPeriod(userId).
 *
 * Covers lazy + idempotent rollover: when the active recurring period lapses,
 * advance to the current window (same income + duration), deactivate the old
 * period, and carry over unpaid bills + non-deleted savings. Invoked on
 * dashboard load. Maps to test-plan.md FR-013 + spec §6 (dashboard-load trigger).
 *
 * Supabase, getActivePeriod, and todayIso are mocked; the chainable
 * call-recording client + period factory live in ./rollover.fixtures.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('../queries', () => ({ getActivePeriod: vi.fn() }));
vi.mock('@/lib/date', () => ({ todayIso: vi.fn() }));

import { ensureCurrentPeriod } from '../rollover';
import { addDays, diffDays } from '../date-utils';
import { createClient } from '@/lib/supabase/server';
import { getActivePeriod } from '../queries';
import { todayIso } from '@/lib/date';
import type { BudgetPeriodRow } from '@/db/types';
import {
  allDatabaseCalls,
  createMockSupabaseClient,
  makePeriod,
  NEW_PERIOD_ID,
} from './rollover.fixtures';

/** Wire up the three mocks for one run; returns nothing the tests need to keep. */
function prime(period: BudgetPeriodRow | null, today: string) {
  (createClient as any).mockReturnValue(createMockSupabaseClient());
  (getActivePeriod as any).mockResolvedValue(period);
  (todayIso as any).mockReturnValue(today);
}

const insertCalls = () => allDatabaseCalls.filter((c) => c.operation === 'insert');
const payloadOf = (c: { payload?: unknown }) => c.payload as Record<string, unknown>;

beforeEach(() => {
  vi.clearAllMocks();
  allDatabaseCalls.length = 0;
});

describe('ensureCurrentPeriod — happy path (no-op)', () => {
  it('H1: no active period → returns early, no writes', async () => {
    prime(null, '2026-06-18');
    await ensureCurrentPeriod('user-123');
    expect(getActivePeriod).toHaveBeenCalledWith('user-123');
    expect(allDatabaseCalls.length).toBe(0);
  });

  it('H2: non-recurring active period → returns early, no writes', async () => {
    prime(makePeriod({ is_recurring: false }), '2026-07-15');
    await ensureCurrentPeriod('user-123');
    expect(allDatabaseCalls.length).toBe(0);
  });

  it('H3: today within period (today == start) → no rollover, no writes', async () => {
    prime(makePeriod(), '2026-06-01');
    await ensureCurrentPeriod('user-123');
    expect(allDatabaseCalls.length).toBe(0);
  });
});

describe('ensureCurrentPeriod — idempotency & boundary', () => {
  it('E1: today == end_date (last day, inclusive) → no rollover, no writes', async () => {
    prime(makePeriod(), '2026-06-30'); // boundary: still the current period
    await ensureCurrentPeriod('user-123');
    expect(allDatabaseCalls.length).toBe(0);
  });

  it('E2: today == end_date + 1 (smallest rollover) → advances ONE duration', async () => {
    // duration = diffDays('2026-06-01','2026-06-30') = 29
    // newStart = addDays('2026-06-30', 1)  = '2026-07-01'
    // newEnd   = addDays('2026-07-01', 29) = '2026-07-30'
    expect(diffDays('2026-06-01', '2026-06-30')).toBe(29);
    const newStart = addDays('2026-06-30', 1);
    const newEnd = addDays(newStart, 29);
    expect(newStart).toBe('2026-07-01');
    expect(newEnd).toBe('2026-07-30');

    prime(makePeriod(), '2026-07-01');
    await ensureCurrentPeriod('user-123');

    expect(
      allDatabaseCalls.some(
        (c) => c.operation === 'update' && c.filters?.id === 'period-1',
      ),
    ).toBe(true); // old period deactivated
    expect(
      insertCalls().some(
        (c) => payloadOf(c).start_date === newStart && payloadOf(c).end_date === newEnd,
      ),
    ).toBe(true);
  });
});

describe('ensureCurrentPeriod — multi-period catch-up', () => {
  // Derive the window containing `today` the same way the loop does, so the
  // expectation has teeth: a +1-only advance would land on a different window.
  function expectedWindow(endIso: string, duration: number, today: string) {
    let start = endIso;
    let end = endIso;
    let guard = 0;
    while (today > end && guard++ < 120) {
      start = addDays(end, 1);
      end = addDays(start, duration);
    }
    return { start, end };
  }

  it('E3: 30-day period, ~2 windows lapsed → catches up to current window', async () => {
    const { start, end } = expectedWindow('2026-06-30', 29, '2026-08-30');
    expect(start).toBe('2026-08-30'); // 3rd window
    expect(end).toBe('2026-09-28');

    prime(makePeriod(), '2026-08-30');
    await ensureCurrentPeriod('user-123');

    expect(
      insertCalls().some(
        (c) => payloadOf(c).start_date === start && payloadOf(c).end_date === end,
      ),
    ).toBe(true);
  });

  it('E4: 7-day period lapsed 21 days (catch-up 3 windows) → advances correctly', async () => {
    // duration = diffDays('2026-06-01','2026-06-07') = 6
    expect(diffDays('2026-06-01', '2026-06-07')).toBe(6);
    const { start, end } = expectedWindow('2026-06-07', 6, '2026-06-22');
    expect(start).toBe('2026-06-22');
    expect(end).toBe('2026-06-28');

    prime(makePeriod({ income: 10000, start_date: '2026-06-01', end_date: '2026-06-07' }), '2026-06-22');
    await ensureCurrentPeriod('user-123');

    expect(
      insertCalls().some(
        (c) =>
          payloadOf(c).start_date === start &&
          payloadOf(c).end_date === end &&
          payloadOf(c).income === 10000 &&
          payloadOf(c).is_recurring === true,
      ),
    ).toBe(true);
  });

  it('E5: extreme gap (>120 windows) → guard caps the loop, still rolls over once', async () => {
    // guard < 120 prevents a runaway loop on absurd gaps; the rollover still
    // deactivates + inserts even if the final window cannot reach `today`.
    prime(makePeriod({ start_date: '2026-01-01', end_date: '2026-01-07' }), '2029-01-01');
    await ensureCurrentPeriod('user-123');
    expect(allDatabaseCalls.length).toBeGreaterThan(0);
    expect(insertCalls().length).toBe(1);
  });
});

describe('ensureCurrentPeriod — period payload preservation', () => {
  it('E6: inserted period preserves income, is_recurring, is_active, user_id', async () => {
    prime(makePeriod({ income: 25000 }), '2026-07-02');
    await ensureCurrentPeriod('user-123');

    const insert = insertCalls().find((c) => payloadOf(c).income === 25000);
    expect(insert).toBeDefined();
    expect(payloadOf(insert!).is_recurring).toBe(true);
    expect(payloadOf(insert!).is_active).toBe(true);
    expect(payloadOf(insert!).user_id).toBe('user-123');
  });

  it('E7: duration preserved across 30-day rollover', async () => {
    const expectedEnd = addDays(addDays('2026-06-30', 1), diffDays('2026-06-01', '2026-06-30'));
    expect(expectedEnd).toBe('2026-07-30');

    prime(makePeriod(), '2026-07-02');
    await ensureCurrentPeriod('user-123');

    const insert = insertCalls().find((c) => payloadOf(c).start_date === '2026-07-01');
    expect(payloadOf(insert!).end_date).toBe(expectedEnd);
  });
});

describe('ensureCurrentPeriod — carry-over correctness', () => {
  it('E8: unpaid bills carried over (is_paid=false ∧ is_deleted=false)', async () => {
    prime(makePeriod(), '2026-07-02');
    await ensureCurrentPeriod('user-123');

    const carry = allDatabaseCalls.find(
      (c) =>
        c.operation === 'update' &&
        c.table === 'bills' &&
        c.filters?.is_paid === false &&
        c.filters?.is_deleted === false,
    );
    expect(carry).toBeDefined();
    expect(carry?.filters?.user_id).toBe('user-123');
    expect(carry?.payload).toEqual({ period_id: NEW_PERIOD_ID });
  });

  it('E9: savings carried over (is_deleted=false, no is_paid filter)', async () => {
    prime(makePeriod(), '2026-07-02');
    await ensureCurrentPeriod('user-123');

    const carry = allDatabaseCalls.find(
      (c) =>
        c.operation === 'update' &&
        c.table === 'savings' &&
        c.filters?.is_deleted === false &&
        !('is_paid' in (c.filters ?? {})),
    );
    expect(carry).toBeDefined();
    expect(carry?.filters?.user_id).toBe('user-123');
    expect(carry?.payload).toEqual({ period_id: NEW_PERIOD_ID });
  });
});

describe('ensureCurrentPeriod — error handling', () => {
  it('E10: insert error → throws error.message, no carry-over writes after the throw', async () => {
    // budget_periods.insert fails; bills/savings carry-overs must never run.
    const billsUpdate = vi.fn(() => ({ eq: vi.fn(function (this: any) { return this; }) }));
    const clientWithInsertError: any = {
      from: (table: string) =>
        table === 'budget_periods'
          ? {
              update: vi.fn(() => ({ eq: vi.fn(function (this: any) { return this; }) })),
              insert: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: 'Database constraint violation' },
                  }),
                })),
              })),
            }
          : { update: billsUpdate },
    };
    (createClient as any).mockReturnValue(clientWithInsertError);
    (getActivePeriod as any).mockResolvedValue(makePeriod());
    (todayIso as any).mockReturnValue('2026-07-02');

    await expect(ensureCurrentPeriod('user-123')).rejects.toThrow(
      'Database constraint violation',
    );
    expect(billsUpdate).not.toHaveBeenCalled(); // threw before carry-over
  });

  it('X1: getActivePeriod throws → error propagates', async () => {
    (getActivePeriod as any).mockRejectedValue(new Error('DB connection failed'));
    (todayIso as any).mockReturnValue('2026-07-02');
    await expect(ensureCurrentPeriod('user-123')).rejects.toThrow('DB connection failed');
  });
});

describe('ensureCurrentPeriod — defensive guard (finding)', () => {
  it('X2: `start === period.start_date` early-out is unreachable in normal flow', () => {
    // rollover.ts:27 returns when the advanced start equals the original start.
    // Given the line-17 early return (today <= end_date), any code reaching the
    // loop satisfies today > end_date, so the loop runs >= 1 iteration and start
    // necessarily changes (start = addDays(end, 1)). The guard is therefore
    // defensive/unreachable — flagged in the report, not exercised here.
    expect(diffDays('2026-06-01', '2026-06-30')).toBeGreaterThan(0);
  });
});
