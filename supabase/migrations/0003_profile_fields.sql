-- Add full_name + user_type to profiles and capture them on signup. (Auth UI)
-- Idempotent. Run after 0001/0002.

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists user_type text;

-- Recreate the signup trigger fn to copy name/type from auth metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, user_type)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'user_type'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
