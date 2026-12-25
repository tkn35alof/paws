-- The portfolio editor: drafts that only their owner can see, and rules for uploads.
-- Safe to run more than once.

-- Changes that aren't published yet. They can't live in portfolio_pages, which clients can read.
create table if not exists public.portfolio_drafts (
  member_id   uuid primary key references public.members(id) on delete cascade,
  pages       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.portfolio_drafts enable row level security;
revoke all on public.portfolio_drafts from anon;
grant select, insert, update, delete on public.portfolio_drafts to authenticated;

drop policy if exists "member_own_portfolio_draft" on public.portfolio_drafts;
create policy "member_own_portfolio_draft"
  on public.portfolio_drafts for all to authenticated
  using (member_id = auth.uid())
  with check (member_id = auth.uid());

-- Uploads: pictures and videos only, up to 50 MB each.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array[
      'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml',
      'video/mp4', 'video/webm', 'video/quicktime'
    ]
where id = 'portfolio-media';

-- "Your uploads" in the editor: each member can list their own files, nobody else's.
drop policy if exists "member_list_own_portfolio_media" on storage.objects;
create policy "member_list_own_portfolio_media"
  on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Check: both numbers should be 1.
select
  (select count(*) from pg_policies where tablename = 'portfolio_drafts') as draft_rule,
  (select count(*) from storage.buckets where id = 'portfolio-media' and file_size_limit = 52428800) as upload_rule;
