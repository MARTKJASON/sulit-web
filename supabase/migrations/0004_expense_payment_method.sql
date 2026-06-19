-- Add payment method to expenses (Add Expense modal). Idempotent.
alter table public.expenses add column if not exists payment_method text;
