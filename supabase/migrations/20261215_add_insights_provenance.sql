-- Track whether a media kit's metrics came through the authenticated Insights upload flow.
-- Existing rows default to false because their metric provenance cannot be established retroactively.
alter table public.media_kits
  add column if not exists insights_verified boolean not null default false;
