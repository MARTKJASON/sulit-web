-- Core Sulit schema: budget periods, records, goals. (FR-002 … FR-013)
-- Every user-data table has RLS keyed to auth.uid(). Money = numeric(12,2) PHP.
-- Soft-delete via is_deleted. Idempotent: safe to re-run.

-- ── Budget periods (FR-002) ───────────────────────────────────────────────
create table if not exists public.budget_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  income numeric(12,2) not null default 0,
  start_date date not null,
  end_date date not null,
  is_recurring boolean not null default true,
  is_active boolean not null default true,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists budget_periods_user_idx on public.budget_periods(user_id, is_active);

-- ── Categories (FR-004): predefined (user_id null) + custom ───────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  is_predefined boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);
-- Per-user hide of a predefined category (FR-4.3)
create table if not exists public.category_hides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, category_id)
);

-- ── Expenses (FR-003) ──────────────────────────────────────────────────────
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_id uuid references public.budget_periods(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  amount numeric(12,2) not null,
  note text,
  spent_on date not null default current_date,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists expenses_user_date_idx on public.expenses(user_id, spent_on);

-- ── Bills (FR-005) ─────────────────────────────────────────────────────────
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_id uuid references public.budget_periods(id) on delete set null,
  name text not null,
  amount numeric(12,2) not null,
  due_date date,
  recurrence text not null default 'once' check (recurrence in ('once','weekly','monthly')),
  is_paid boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bills_user_idx on public.bills(user_id);

-- ── Savings (FR-006) ───────────────────────────────────────────────────────
create table if not exists public.savings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_id uuid references public.budget_periods(id) on delete set null,
  name text not null,
  target_amount numeric(12,2),
  allocated_amount numeric(12,2) not null default 0,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists savings_user_idx on public.savings(user_id);

-- ── Debts + repayments (FR-007) ────────────────────────────────────────────
create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  total_owed numeric(12,2) not null,
  due_date date,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.debt_repayments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  debt_id uuid not null references public.debts(id) on delete cascade,
  period_id uuid references public.budget_periods(id) on delete set null,
  amount numeric(12,2) not null,
  paid_on date not null default current_date,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists debt_repayments_user_idx on public.debt_repayments(user_id, debt_id);

-- ── Extra income (FR-008) ──────────────────────────────────────────────────
create table if not exists public.extra_income (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_id uuid references public.budget_periods(id) on delete set null,
  amount numeric(12,2) not null,
  source text,
  received_on date not null default current_date,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists extra_income_user_idx on public.extra_income(user_id);

-- ── Goals + contributions (FR-012) ─────────────────────────────────────────
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(12,2) not null,
  target_date date not null,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  amount numeric(12,2) not null,
  contributed_on date not null default current_date,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists goal_contributions_user_idx on public.goal_contributions(user_id, goal_id);

-- ── Row Level Security ─────────────────────────────────────────────────────
-- Owner-only policy for the standard user tables.
do $$
declare t text;
begin
  foreach t in array array[
    'budget_periods','category_hides','expenses','bills','savings',
    'debts','debt_repayments','extra_income','goals','goal_contributions'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "owner all" on public.%I;', t);
    execute format(
      'create policy "owner all" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid());',
      t
    );
  end loop;
end $$;

-- Categories: read own + global predefined; write only own.
alter table public.categories enable row level security;
drop policy if exists "categories read" on public.categories;
create policy "categories read" on public.categories
  for select using (user_id = auth.uid() or is_predefined);
drop policy if exists "categories insert" on public.categories;
create policy "categories insert" on public.categories
  for insert with check (user_id = auth.uid());
drop policy if exists "categories update" on public.categories;
create policy "categories update" on public.categories
  for update using (user_id = auth.uid());
drop policy if exists "categories delete" on public.categories;
create policy "categories delete" on public.categories
  for delete using (user_id = auth.uid());

-- ── Seed predefined categories (idempotent) ────────────────────────────────
insert into public.categories (name, is_predefined)
select v.name, true
from (values ('Food'),('Transport'),('Bills'),('Shopping'),('Health'),('Utilities'),('Others')) as v(name)
where not exists (
  select 1 from public.categories c where c.is_predefined and c.name = v.name
);
