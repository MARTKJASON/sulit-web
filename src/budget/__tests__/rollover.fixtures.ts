/**
 * Shared test fixtures for rollover.test.ts: a call-recording Supabase client
 * mock + a BudgetPeriodRow factory. Filename is not `*.test.ts`, so vitest's
 * `include` glob does not collect it as a suite.
 */
import type { BudgetPeriodRow } from '@/db/types';

/** Id the mocked insert returns for the freshly created period. */
export const NEW_PERIOD_ID = 'new-period-id-123';

/** One recorded write (deactivate / insert / carry-over) seen by the mock. */
export interface MockQueryCall {
  table: string;
  operation: 'update' | 'insert';
  payload?: unknown;
  filters?: Record<string, unknown>;
}

/** Module-level sink: every write the mock client receives. Reset per test. */
export const allDatabaseCalls: MockQueryCall[] = [];

/**
 * Mimics the supabase-js chainable API the rollover uses:
 *   from(t).update(payload).eq().eq()           → deactivate + carry-overs
 *   from(t).insert(payload).select(p).single()  → create new period
 * Records table/operation/payload/filters so tests assert the exact writes.
 */
export function createMockSupabaseClient() {
  return {
    from: (table: string) => {
      let currentOp: 'update' | 'insert' | '' = '';
      let currentPayload: unknown;
      let currentFilters: Record<string, unknown> = {};

      const recordCall = () => {
        if (currentOp) {
          allDatabaseCalls.push({
            table,
            operation: currentOp as 'update' | 'insert',
            payload: currentPayload,
            filters: { ...currentFilters },
          });
        }
      };

      // eq() is unboundedly chainable and thenable (awaited at the end of a chain).
      const createEqChain = (): any => {
        return (field: string, value: unknown) => {
          currentFilters[field] = value;
          return {
            eq: createEqChain(),
            then: (onFulfilled: any, onRejected?: any) => {
              recordCall();
              return Promise.resolve({ data: null, error: null }).then(
                onFulfilled,
                onRejected,
              );
            },
            catch: (onRejected: any) => {
              recordCall();
              return Promise.resolve({ data: null, error: null }).catch(onRejected);
            },
          };
        };
      };

      return {
        update: (payload: unknown) => {
          currentOp = 'update';
          currentPayload = payload;
          currentFilters = {};
          return { eq: createEqChain() };
        },
        insert: (payload: unknown) => {
          currentOp = 'insert';
          currentPayload = payload;
          currentFilters = {};
          return {
            select: (_path: string) => ({
              single: async () => {
                recordCall();
                return { data: { id: NEW_PERIOD_ID }, error: null };
              },
            }),
          };
        },
      };
    },
  };
}

/** A recurring, active period (Jun 1–30, ₱15000). Override any field. */
export function makePeriod(overrides: Partial<BudgetPeriodRow> = {}): BudgetPeriodRow {
  return {
    id: 'period-1',
    user_id: 'user-123',
    income: 15000,
    start_date: '2026-06-01',
    end_date: '2026-06-30',
    is_recurring: true,
    is_active: true,
    is_deleted: false,
    created_at: '2026-06-01T00:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
    ...overrides,
  };
}
