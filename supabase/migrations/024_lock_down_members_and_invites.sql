-- PAWS: close the open rules on members, invites and public photos. Run once in the Supabase SQL Editor (safe to run again).
--
-- Before this: anyone could read every invite (code and email), a new account could add itself to the team, and anyone
-- could change or delete files in member-photos-public.
-- After this: people join only through join_with_invite(), and only the owner changes who is on the team.
-- Invites nobody used yet get a new code, because the old ones could be read by anyone: send those people a new link.

begin;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_owner from public.members where id = auth.uid()), false);
$$;

create or replace function public.has_perm(flag text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select (permissions ->> flag)::boolean from public.members where id = auth.uid()), false);
$$;

create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where id = auth.uid());
$$;

-- Start clean: drop every rule on these two tables and on the public photo folder
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('members', 'invites') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
  for p in select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects'
           and (coalesce(qual, '') || coalesce(with_check, '')) like '%member-photos-public%' loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

alter table public.members enable row level security;
alter table public.invites enable row level security;

-- Members
create policy "public_read_published_members" on public.members for select using ( published = true );
create policy "team_read_members" on public.members for select to authenticated using ( public.is_team() );
create policy "self_or_owner_update_members" on public.members for update to authenticated
  using ( id = auth.uid() or public.is_owner() ) with check ( id = auth.uid() or public.is_owner() );
create policy "owner_insert_members" on public.members for insert to authenticated with check ( public.is_owner() );
create policy "owner_delete_members" on public.members for delete to authenticated using ( public.is_owner() );

-- Members change their own name, texts and photo. Only the owner changes the rest.
create or replace function public.guard_member_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') or public.is_owner() then
    return new; -- the SQL Editor, the server's key, or the owner
  end if;
  if new.id is distinct from old.id or new.slug is distinct from old.slug or new.is_owner is distinct from old.is_owner
     or new.permissions is distinct from old.permissions or new.member_visible is distinct from old.member_visible
     or new.display_order is distinct from old.display_order
     or (new.published is distinct from old.published and not public.has_perm('can_publish')) then
    raise exception 'Only the owner can change this.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists guard_member_update on public.members;
create trigger guard_member_update before update on public.members for each row execute function public.guard_member_update();

-- Invites: only the owner, or someone allowed to invite
create policy "inviter_read_invites" on public.invites for select to authenticated using ( public.is_owner() or public.has_perm('can_invite') );
create policy "inviter_insert_invites" on public.invites for insert to authenticated with check ( public.is_owner() or public.has_perm('can_invite') );
create policy "inviter_delete_invites" on public.invites for delete to authenticated using ( public.is_owner() or public.has_perm('can_invite') );
create policy "owner_update_invites" on public.invites for update to authenticated using ( public.is_owner() ) with check ( public.is_owner() );

-- What the sign-up page may know about one invite, for someone who has its code
create or replace function public.invite_info(invite_code text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('email', email, 'used', redeemed_at is not null)
  from public.invites where code = invite_code and length(invite_code) >= 10;
$$;

-- Join the team with an invite: right email, unused code, once
create or replace function public.join_with_invite(invite_code text, full_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  my_email text;
  inv public.invites;
  base text;
  want text;
  n int := 1;
  clean text := left(btrim(regexp_replace(coalesce(full_name, ''), '\s+', ' ', 'g')), 80);
begin
  if me is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select slug into want from public.members where id = me;
  if found then return want; end if; -- already on the team
  select * into inv from public.invites where code = invite_code and length(invite_code) >= 10 for update;
  if not found then raise exception 'This invite isn''t valid any more. Ask for a new one.' using errcode = 'P0001'; end if;
  if inv.redeemed_at is not null then raise exception 'This invite has already been used.' using errcode = 'P0001'; end if;
  select email into my_email from auth.users where id = me;
  if inv.email is null or lower(inv.email) <> lower(coalesce(my_email, '')) then
    raise exception 'This invite is for a different email address.' using errcode = 'P0001';
  end if;
  if clean = '' then clean := split_part(my_email, '@', 1); end if;
  base := btrim(regexp_replace(lower(clean), '[^a-z0-9]+', '-', 'g'), '-');
  if base = '' then base := 'member'; end if;
  want := base;
  while exists (select 1 from public.members where slug = want) loop n := n + 1; want := base || '-' || n; end loop;
  insert into public.members (id, slug, display_name, member_visible, published, is_owner, display_order)
    values (me, want, clean, true, false, false, 99);
  update public.invites set redeemed_at = now(), member_id = me where code = inv.code;
  return want;
end $$;

revoke all on function public.invite_info(text), public.join_with_invite(text, text), public.guard_member_update() from public, anon, authenticated;
grant execute on function public.invite_info(text) to anon, authenticated;
grant execute on function public.join_with_invite(text, text) to authenticated;
grant execute on function public.is_owner(), public.has_perm(text), public.is_team() to anon, authenticated;

-- Public photos: anyone sees a photo through its address (the folder is public), only the owner changes files
create policy "owner_read_public_photos" on storage.objects for select to authenticated using ( bucket_id = 'member-photos-public' and public.is_owner() );
create policy "owner_insert_public_photos" on storage.objects for insert to authenticated with check ( bucket_id = 'member-photos-public' and public.is_owner() );
create policy "owner_update_public_photos" on storage.objects for update to authenticated
  using ( bucket_id = 'member-photos-public' and public.is_owner() ) with check ( bucket_id = 'member-photos-public' and public.is_owner() );
create policy "owner_delete_public_photos" on storage.objects for delete to authenticated using ( bucket_id = 'member-photos-public' and public.is_owner() );

-- An account that isn't on the team can't upload anything
drop policy if exists "team_only_uploads" on storage.objects;
create policy "team_only_uploads" on storage.objects as restrictive for insert to authenticated with check ( public.is_team() );

-- New codes for invites nobody used yet
update public.invites set code = upper(replace(gen_random_uuid()::text, '-', '')) where redeemed_at is null;

commit;

-- Check this list: only you should say true, and you should know everyone on it.
select m.display_name, m.slug, m.is_owner, m.published, m.created_at, u.email
from public.members m left join auth.users u on u.id = m.id order by m.is_owner desc, m.created_at;
