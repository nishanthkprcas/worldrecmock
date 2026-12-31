-- TransitTrack Supabase PostgreSQL Schema
-- No credentials or secrets included.

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Roles
create table if not exists public.roles (
    id smallint primary key,
    name text not null unique check (name in ('owner', 'manager', 'staff')),
    description text,
    created_at timestamptz not null default now()
);

insert into public.roles (id, name, description) values
    (1, 'owner', 'Full restaurant oversight, financial analytics, and user management'),
    (2, 'manager', 'Daily operations, inventory control, and shift waste review'),
    (3, 'staff', 'Quick waste logging and expiry alert viewing')
on conflict (id) do nothing;

-- 2. Restaurants
create table if not exists public.restaurants (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(trim(name)) > 0),
    location text,
    timezone text not null default 'UTC',
    currency text not null default 'USD',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 3. Users (linked to Supabase auth.users)
create table if not exists public.users (
    id uuid primary key references auth.users(id) on delete cascade,
    restaurant_id uuid references public.restaurants(id) on delete set null,
    role_id smallint not null references public.roles(id),
    email text not null unique,
    full_name text not null check (char_length(trim(full_name)) > 0),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 4. Dishes
create table if not exists public.dishes (
    id uuid primary key default gen_random_uuid(),
    restaurant_id uuid not null references public.restaurants(id) on delete cascade,
    name text not null check (char_length(trim(name)) > 0),
    category text not null default 'general',
    unit text not null default 'kg' check (unit in ('kg', 'g', 'l', 'ml', 'pcs', 'portions')),
    unit_cost numeric(10, 2) not null default 0 check (unit_cost >= 0),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (restaurant_id, name)
);

-- 5. Waste Records
create table if not exists public.waste_records (
    id uuid primary key default gen_random_uuid(), -- supports client-generated UUID for offline sync
    restaurant_id uuid not null references public.restaurants(id) on delete cascade,
    dish_id uuid not null references public.dishes(id) on delete restrict,
    logged_by uuid not null references public.users(id) on delete restrict,
    quantity numeric(10, 3) not null check (quantity > 0),
    reason text not null check (reason in ('spoilage', 'over_prep', 'burnt', 'plate_waste', 'dropped', 'other')),
    estimated_cost numeric(10, 2) not null default 0 check (estimated_cost >= 0),
    notes text,
    logged_at timestamptz not null default now(),
    synced_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_users_restaurant_id on public.users(restaurant_id);
create index if not exists idx_users_role_id on public.users(role_id);
create index if not exists idx_dishes_restaurant_id on public.dishes(restaurant_id);
create index if not exists idx_waste_records_restaurant_logged_at on public.waste_records(restaurant_id, logged_at desc);
create index if not exists idx_waste_records_dish_id on public.waste_records(dish_id);
create index if not exists idx_waste_records_logged_by on public.waste_records(logged_by);
create index if not exists idx_waste_records_reason on public.waste_records(reason);
