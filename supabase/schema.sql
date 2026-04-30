-- GrowthLens AI schema for Supabase PostgreSQL
-- Run this once in Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  role text not null check (role in ('investor', 'startup', 'bank', 'admin')),
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists startups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image text,
  industry text not null,
  description text not null,
  founder_name text not null,
  owner_id uuid not null references users(id) on delete cascade,
  status text not null check (status in ('pending', 'approved', 'rejected')) default 'pending',
  valuation bigint not null default 0,
  funding_round text not null default 'Seed',
  investment_required bigint not null default 0,
  equity_offered numeric not null default 0,
  revenue bigint not null default 0,
  turnover bigint not null default 0,
  profit_margin numeric not null default 0,
  burn_rate bigint not null default 0,
  customer_growth numeric not null default 0,
  funding_raised bigint not null default 0,
  revenue_history jsonb not null default '[]'::jsonb,
  documents jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists loans (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references startups(id) on delete cascade,
  startup_name text not null,
  amount bigint not null,
  purpose text not null,
  status text not null check (status in ('pending', 'approved', 'rejected')) default 'pending',
  revenue bigint not null default 0,
  turnover bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists investments (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references startups(id) on delete cascade,
  investor_id uuid not null references users(id) on delete cascade,
  amount bigint not null,
  equity numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists chats (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references users(id) on delete cascade,
  receiver_id uuid not null references users(id) on delete cascade,
  content text not null,
  timestamp timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_startups_owner_id on startups(owner_id);
create index if not exists idx_startups_status on startups(status);
create index if not exists idx_loans_startup_id on loans(startup_id);
create index if not exists idx_loans_status on loans(status);
create index if not exists idx_investments_startup_id on investments(startup_id);
create index if not exists idx_investments_investor_id on investments(investor_id);
create index if not exists idx_chats_sender_receiver_time on chats(sender_id, receiver_id, timestamp);
