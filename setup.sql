-- Dumbbell tracker setup. Paste all of this into Supabase > SQL Editor and press Run.
-- It is safe to run more than once, and it never deletes your data.

-- One row per person, holding their workouts, body numbers and rewards.
create table if not exists public.tracker (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);

-- You can only see and change your own row. Visitors who aren't signed in get nothing.
alter table public.tracker enable row level security;
revoke all on public.tracker from anon, authenticated;
grant select, insert, update on public.tracker to authenticated;

drop policy if exists "read own data" on public.tracker;
create policy "read own data" on public.tracker for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "add own data" on public.tracker;
create policy "add own data" on public.tracker for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "change own data" on public.tracker;
create policy "change own data" on public.tracker for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- A private place for the exercise pictures. Each person only reaches their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 10485760, array['image/gif', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "tracker: read own pictures" on storage.objects;
create policy "tracker: read own pictures" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "tracker: add own pictures" on storage.objects;
create policy "tracker: add own pictures" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "tracker: replace own pictures" on storage.objects;
create policy "tracker: replace own pictures" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
