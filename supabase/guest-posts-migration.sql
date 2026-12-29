-- Enable visitor submissions without accounts.
alter table public.posts add column if not exists author_name text not null default '访客';
alter table public.posts alter column user_id drop not null;
alter table public.posts drop constraint if exists posts_user_id_fkey;
alter table public.posts add constraint posts_user_id_fkey
  foreign key(user_id) references auth.users(id) on delete set null;

drop function if exists public.create_post_with_tags(text,text,text,text,text[]);
create or replace function public.create_post_with_tags(
  p_title text,
  p_body text,
  p_category text,
  p_image_url text,
  p_tag_names text[],
  p_author_name text default '访客'
) returns bigint
language plpgsql
security definer
set search_path=public
as $$
declare
  new_id bigint;
  tag_name text;
  tag_group text;
  current_user_id uuid := auth.uid();
begin
  if length(trim(coalesce(p_author_name,''))) not between 1 and 30 then
    raise exception '昵称必须为 1 至 30 个字符';
  end if;
  if length(trim(coalesce(p_title,''))) not between 1 and 180 then
    raise exception '标题必须为 1 至 180 个字符';
  end if;
  if length(trim(coalesce(p_body,'')))=0 then
    raise exception '正文不能为空';
  end if;
  if p_category not in ('同人文','同人图','讨论','站务') then
    raise exception '无效版块';
  end if;
  if p_category in ('同人文','同人图') then
    if coalesce(array_length(p_tag_names,1),0)<2 then
      raise exception '同人文和同人图必须填写原作及分级标签';
    end if;
    if not exists(select 1 from unnest(p_tag_names) n where n in ('全年龄','R15','R18')) then
      raise exception '必须选择分级';
    end if;
    if (select count(*) from unnest(p_tag_names) n where n in ('全年龄','R15','R18'))<>1 then
      raise exception '只能选择一个分级';
    end if;
    if p_category='同人图' and p_image_url is null then
      raise exception '同人图必须上传图片';
    end if;
  end if;
  insert into public.posts(user_id,author_name,title,body,category,image_url)
  values(current_user_id,trim(p_author_name),trim(p_title),trim(p_body),p_category,p_image_url)
  returning id into new_id;
  foreach tag_name in array coalesce(p_tag_names,'{}'::text[]) loop
    tag_group:=case
      when tag_name in ('全年龄','R15','R18') then '分级'
      when tag_name in ('角色死亡','刀','OOC','暴力','成人主题','剧透') then '预警'
      else '原作'
    end;
    insert into public.tags(name,group_name)
    values(tag_name,tag_group) on conflict(name,group_name) do nothing;
    insert into public.post_tags(post_id,tag_id)
    select new_id,id from public.tags
    where name=tag_name and group_name=tag_group
    on conflict do nothing;
  end loop;
  return new_id;
end;
$$;

grant execute on function public.create_post_with_tags(text,text,text,text,text[],text) to anon,authenticated;

drop policy if exists "guest post images upload" on storage.objects;
create policy "guest post images upload" on storage.objects
for insert to anon
with check(bucket_id='post-images' and (storage.foldername(name))[1]='guest');
