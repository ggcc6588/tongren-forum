-- Allow authors to make their own works private.
alter table public.posts
  add column if not exists is_private boolean not null default false;

drop policy if exists "posts readable" on public.posts;
drop policy if exists "posts visible unless private" on public.posts;
create policy "posts visible unless private" on public.posts
  for select
  using (is_private = false or auth.uid() = user_id);

drop policy if exists "posts owner update" on public.posts;
create policy "posts owner update" on public.posts
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select on public.posts to anon, authenticated;
grant update on public.posts to authenticated;
