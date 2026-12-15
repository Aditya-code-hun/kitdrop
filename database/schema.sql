-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table linked to Supabase Auth
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  username text unique not null,
  full_name text,
  instagram_handle text,
  niche text default 'Tech & AI',
  plan_type text default 'free' check (plan_type in ('free', 'pro_monthly', 'pro_annual', 'deal_pass')),
  referred_by text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Media Kits table (1 active kit per creator for MVP)
create table public.media_kits (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique not null,
  template_id text default 'minimal' check (template_id in ('minimal', 'editorial', 'dark')),
  
  -- Extracted Metrics (from Screenshot Vision or Manual Edit)
  followers integer default 0,
  accounts_reached integer default 0,
  engagement_rate numeric(5,2) default 0.00,
  top_cities jsonb default '[]'::jsonb,
  age_split jsonb default '{}'::jsonb,
  gender_split jsonb default '{"male": 50, "female": 50}'::jsonb,
  
  -- AI-Generated Positioning
  bio text,
  positioning_headline text,
  brand_fit_categories jsonb default '[]'::jsonb,
  pitch_email_template text,
  
  -- Calculated Rates (in INR)
  rate_reel integer default 0,
  rate_story integer default 0,
  rate_post integer default 0,
  
  insights_uploaded boolean not null default false,
  is_published boolean default true,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.media_kits enable row level security;

-- Public read access for published kits (so kitdrop.vercel.app/username works without login)
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Published media kits are viewable by everyone"
  on public.media_kits for select using (is_published = true or auth.uid() = user_id);

create policy "Users can insert own media kit"
  on public.media_kits for insert with check (auth.uid() = user_id);

create policy "Users can update own media kit"
  on public.media_kits for update using (auth.uid() = user_id);
