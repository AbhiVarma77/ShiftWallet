-- ShiftWallet account profiles.
-- One row per account in public.profiles, kept up to date by a trigger on
-- auth.users, so it is filled no matter how the account was made: email &
-- password, Google, Apple, Microsoft, GitHub or Facebook. A first social
-- sign-in creates the auth user, which creates the profile here.
--
-- auth.users stays the source of truth: the app edits the name/phone through
-- supabase.auth.updateUser(), and the trigger copies the change across. Clients
-- can only read their own row. Deleting the account removes the row (cascade).
-- Safe to run more than once.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  phone text,
  -- How the account can sign in, e.g. {email} or {google,apple}.
  providers text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);

-- security definer: runs as the table owner because it is fired by the auth
-- service writing to auth.users, not by an app user.
create or replace function public.shiftmate_sync_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  app jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
begin
  insert into public.profiles as p (id, email, full_name, avatar_url, phone, providers, created_at, updated_at, last_sign_in_at)
  values (
    new.id,
    new.email,
    -- Each provider names it differently (email/Google: full_name,
    -- Microsoft/Facebook: name, GitHub: name or user_name).
    nullif(trim(coalesce(meta->>'full_name', meta->>'name', meta->>'user_name', meta->>'preferred_username', '')), ''),
    nullif(coalesce(meta->>'avatar_url', meta->>'picture', ''), ''),
    nullif(trim(coalesce(meta->>'phone', new.phone, '')), ''),
    case
      when jsonb_typeof(app->'providers') = 'array' then array(select jsonb_array_elements_text(app->'providers'))
      when app ? 'provider' then array[app->>'provider']
      else '{}'::text[]
    end,
    coalesce(new.created_at, now()),
    now(),
    new.last_sign_in_at
  )
  on conflict (id) do update set
    email = excluded.email,
    -- Keep a name we already have if this provider didn't send one
    -- (e.g. Apple only shares the name on the very first sign-in).
    full_name = coalesce(excluded.full_name, p.full_name),
    avatar_url = coalesce(excluded.avatar_url, p.avatar_url),
    phone = excluded.phone,
    providers = excluded.providers,
    updated_at = now(),
    last_sign_in_at = excluded.last_sign_in_at;
  return new;
end;
$$;

-- Only the auth service should fire this, never an API caller.
revoke all on function public.shiftmate_sync_profile() from public, anon, authenticated;

drop trigger if exists shiftmate_sync_profile on auth.users;
create trigger shiftmate_sync_profile
  after insert or update of email, phone, raw_user_meta_data, raw_app_meta_data, last_sign_in_at on auth.users
  for each row execute function public.shiftmate_sync_profile();

-- Backfill accounts that existed before this migration.
insert into public.profiles (id, email, full_name, avatar_url, phone, providers, created_at, updated_at, last_sign_in_at)
select
  u.id,
  u.email,
  nullif(trim(coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'user_name', u.raw_user_meta_data->>'preferred_username', '')), ''),
  nullif(coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture', ''), ''),
  nullif(trim(coalesce(u.raw_user_meta_data->>'phone', u.phone, '')), ''),
  case
    when jsonb_typeof(u.raw_app_meta_data->'providers') = 'array' then array(select jsonb_array_elements_text(u.raw_app_meta_data->'providers'))
    when u.raw_app_meta_data ? 'provider' then array[u.raw_app_meta_data->>'provider']
    else '{}'::text[]
  end,
  coalesce(u.created_at, now()),
  now(),
  u.last_sign_in_at
from auth.users u
on conflict (id) do nothing;

-- ── Row-level security: read your own profile only ───────────────────────────

alter table public.profiles enable row level security;
drop policy if exists "owner can read" on public.profiles;
create policy "owner can read" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
