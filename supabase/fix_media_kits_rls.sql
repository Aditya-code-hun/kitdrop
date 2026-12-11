-- KitDrop: secure media_kits permissions
-- Run in Supabase SQL Editor.

alter table public.media_kits enable row level security;

-- Allow the app to read published kits publicly.
grant select on table public.media_kits to anon, authenticated;

-- Allow signed-in creators to create and update their own kits.
grant insert, update on table public.media_kits to authenticated;

drop policy if exists "Public can read published media kits" on public.media_kits;
create policy "Public can read published media kits"
on public.media_kits
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Creators can read own media kits" on public.media_kits;
create policy "Creators can read own media kits"
on public.media_kits
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Creators can insert own media kits" on public.media_kits;
create policy "Creators can insert own media kits"
on public.media_kits
for insert
to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Creators can update own media kits" on public.media_kits;
create policy "Creators can update own media kits"
on public.media_kits
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
