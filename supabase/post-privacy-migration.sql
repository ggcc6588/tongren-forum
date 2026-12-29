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

-- Also hide related discussion, tags and likes for private works.
drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments
  for select
  using (
    exists (
      select 1 from public.posts p
      where p.id = comments.post_id
        and (p.is_private = false or auth.uid() = p.user_id)
    )
  );

drop policy if exists "post tags readable" on public.post_tags;
create policy "post tags readable" on public.post_tags
  for select
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_tags.post_id
        and (p.is_private = false or auth.uid() = p.user_id)
    )
  );

drop policy if exists "likes visible to signed in users" on public.post_likes;
create policy "likes visible to signed in users" on public.post_likes
  for select to authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_likes.post_id
        and (p.is_private = false or auth.uid() = p.user_id)
    )
  );
