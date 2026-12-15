-- Track whether a media kit's metrics came from the Insights screenshot upload flow.
-- Existing rows default to false because their metric provenance cannot be established retroactively.
alter table public.media_kits
  add column if not exists insights_uploaded boolean not null default false;
