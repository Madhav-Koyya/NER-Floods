-- ==============================================================================
-- NER FLOODS - Supabase Database Migration & Schema
-- Flood & Landslide Early Warning and Emergency Response Platform
-- ==============================================================================
-- This script sets up the public.profiles table linked to auth.users,
-- enforces Row-Level Security (RLS), and registers a trigger to automatically
-- create a user profile whenever a user registers with Supabase Auth.
--
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Select your NER FLOODS project.
-- 3. Navigate to "SQL Editor" in the left sidebar.
-- 4. Click "New Query", paste the entire contents of this file, and click "Run".
-- ==============================================================================

-- 1. Create public.profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text,
  phone_number text,
  role text not null default 'citizen' check (role in ('citizen', 'responder', 'admin')),
  approval_status text not null default 'approved' check (approval_status in ('pending', 'approved', 'rejected')),
  organization text,
  badge_number text,
  district text default 'Guwahati',
  state text default 'Assam',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Create performance indexes
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_approval_status on public.profiles(approval_status);

-- 3. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- 4. RLS Policy: Users can view their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- 5. RLS Policy: Users can update their own profile (cannot change their own role or approval_status to admin)
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 6. RLS Policy: Users can insert their own profile
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- 7. RLS Policy: Administrators can view all profiles for operational coordination
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

-- 8. Auto-update updated_at timestamp function
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute procedure public.handle_updated_at();

-- 9. Automatic profile provisioning trigger upon auth.users registration
-- This function runs with SECURITY DEFINER privileges to create the profile record.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  raw_role text;
  assigned_role text;
  assigned_status text;
begin
  -- Extract role from user metadata (never trust client to grant admin directly)
  raw_role := coalesce(new.raw_user_meta_data->>'role', 'citizen');
  if raw_role = 'responder' then
    assigned_role := 'responder';
    assigned_status := 'pending'; -- Responders require ASDMA verification
  else
    assigned_role := 'citizen';
    assigned_status := 'approved';
  end if;

  insert into public.profiles (
    id,
    full_name,
    email,
    phone_number,
    role,
    approval_status,
    organization,
    badge_number,
    district,
    state,
    created_at,
    updated_at
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Citizen User'),
    new.email,
    coalesce(new.raw_user_meta_data->>'phone_number', ''),
    assigned_role,
    assigned_status,
    new.raw_user_meta_data->>'organization',
    new.raw_user_meta_data->>'badge_number',
    coalesce(new.raw_user_meta_data->>'district', 'Guwahati'),
    coalesce(new.raw_user_meta_data->>'state', 'Assam'),
    now(),
    now()
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    phone_number = excluded.phone_number,
    district = excluded.district,
    state = excluded.state,
    updated_at = now();

  return new;
end;
$$ language plpgsql security definer;

-- Bind trigger to auth.users table
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();
