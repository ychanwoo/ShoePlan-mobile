create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  runner_nickname text,
  motto text,
  height integer,
  weight integer,
  running_distance text,
  running_distance_custom integer,
  running_type text,
  running_place text,
  shoe_pros text[] not null default '{}',
  shoe_cons text[] not null default '{}',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.running_shoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  brand text not null,
  model text not null,
  purchase_date date not null,
  initial_mileage integer not null default 0,
  current_mileage integer not null default 0,
  notes text,
  is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.outsole_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  shoe_id uuid references public.running_shoes(id) on delete set null,
  image_url text,
  dominant_wear_side text not null default 'unknown',
  wear_severity text not null default 'low',
  confidence numeric(5, 4) not null default 0,
  summary text not null default '',
  recommendation text not null default '',
  model_version text not null default 'stub-heuristic-v1',
  raw_output jsonb,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_running_shoes_updated_at on public.running_shoes;
create trigger set_running_shoes_updated_at
before update on public.running_shoes
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.running_shoes enable row level security;
alter table public.outsole_analyses enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = user_id);

drop policy if exists "running_shoes_select_own" on public.running_shoes;
create policy "running_shoes_select_own"
on public.running_shoes for select
using (auth.uid() = user_id);

drop policy if exists "running_shoes_insert_own" on public.running_shoes;
create policy "running_shoes_insert_own"
on public.running_shoes for insert
with check (auth.uid() = user_id);

drop policy if exists "running_shoes_update_own" on public.running_shoes;
create policy "running_shoes_update_own"
on public.running_shoes for update
using (auth.uid() = user_id);

drop policy if exists "outsole_analyses_select_own" on public.outsole_analyses;
create policy "outsole_analyses_select_own"
on public.outsole_analyses for select
using (auth.uid() = user_id);

drop policy if exists "outsole_analyses_insert_own" on public.outsole_analyses;
create policy "outsole_analyses_insert_own"
on public.outsole_analyses for insert
with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('outsole-images', 'outsole-images', true)
on conflict (id) do nothing;

drop policy if exists "outsole_images_select" on storage.objects;
create policy "outsole_images_select"
on storage.objects for select
using (bucket_id = 'outsole-images');

drop policy if exists "outsole_images_insert_own" on storage.objects;
create policy "outsole_images_insert_own"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'outsole-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "outsole_images_update_own" on storage.objects;
create policy "outsole_images_update_own"
on storage.objects for update to authenticated
using (
  bucket_id = 'outsole-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);
