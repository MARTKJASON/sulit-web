/**
 * DB row types for Sulit. Mirrors supabase/migrations.
 * NOTE: ideally generated via `supabase gen types typescript` and re-exported
 * here; hand-written for now (no CLI link). Keep in sync with the migrations.
 */

export type Recurrence = 'once' | 'weekly' | 'monthly';

export type BudgetPeriodRow = {
  id: string;
  user_id: string;
  income: number;
  start_date: string;
  end_date: string;
  is_recurring: boolean;
  is_active: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  user_id: string | null;
  name: string;
  is_predefined: boolean;
  is_deleted: boolean;
  created_at: string;
};

export type ExpenseRow = {
  id: string;
  user_id: string;
  period_id: string | null;
  category_id: string | null;
  amount: number;
  note: string | null;
  payment_method: string | null;
  spent_on: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type BillRow = {
  id: string;
  user_id: string;
  period_id: string | null;
  name: string;
  amount: number;
  due_date: string | null;
  recurrence: Recurrence;
  is_paid: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type SavingRow = {
  id: string;
  user_id: string;
  period_id: string | null;
  name: string;
  target_amount: number | null;
  allocated_amount: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type DebtRow = {
  id: string;
  user_id: string;
  name: string;
  total_owed: number;
  due_date: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type DebtRepaymentRow = {
  id: string;
  user_id: string;
  debt_id: string;
  period_id: string | null;
  amount: number;
  paid_on: string;
  is_deleted: boolean;
  created_at: string;
};

export type ExtraIncomeRow = {
  id: string;
  user_id: string;
  period_id: string | null;
  amount: number;
  source: string | null;
  received_on: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type GoalRow = {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  target_date: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type GoalContributionRow = {
  id: string;
  user_id: string;
  goal_id: string;
  amount: number;
  contributed_on: string;
  is_deleted: boolean;
  created_at: string;
};
