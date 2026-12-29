-- Password-protected deletion for guest-authored posts.
-- Password hashes are stored separately and are never exposed by the public posts query.
create extension if not exists pgcrypto;

create table if not exists public.guest_post_secrets (
  post_id bigint primary key references public.posts(id) on delete cascade,
  password_hash text not null,
  created_at timestamptz not null default now()
);
alter table public.guest_post_secrets enable row level security;
revoke all on public.guest_post_secrets from anon, authenticated;

drop function if exists public.create_post_with_tags(text,text,text,text,text[],text);
drop function if exists public.create_post_with_tags(text,text,text,text,text[],text,text);
create or replace function public.create_post_with_tags(
  p_title text,
  p_body text,
  p_category text,
  p_image_url text,
  p_tag_names text[],
  p_author_name text default '访客',
  p_delete_password text default null
) returns bigint
language plpgsql security definer set search_path=public,extensions as $$
declare
  new_id bigint;
  tag_name text;
  tag_group text;
  current_user_id uuid := auth.uid();
begin
  if length(trim(coalesce(p_author_name,''))) not between 1 and 30 then
    raise exception '昵称必须为 1 至 30 个字符';
  end if;
  if current_user_id is null and length(coalesce(p_delete_password,'')) not between 6 and 64 then
    raise exception '游客发布必须设置 6 至 64 位删除密码';
  end if;
  if length(trim(coalesce(p_title,''))) not between 1 and 180 then raise exception '标题必须为 1 至 180 个字符'; end if;
  if length(trim(coalesce(p_body,'')))=0 then raise exception '正文不能为空'; end if;
  if p_category not in ('同人文','同人图','讨论','站务') then raise exception '无效版块'; end if;
  if p_category in ('同人文','同人图') then
    if coalesce(array_length(p_tag_names,1),0)<2 then raise exception '同人文和同人图必须填写原作及分级标签'; end if;
    if not exists(select 1 from unnest(p_tag_names) n where n in ('全年龄','R15','R18')) then raise exception '必须选择分级'; end if;
    if (select count(*) from unnest(p_tag_names) n where n in ('全年龄','R15','R18'))<>1 then raise exception '只能选择一个分级'; end if;
    if p_category='同人图' and p_image_url is null then raise exception '同人图必须上传图片'; end if;
  end if;
  insert into public.posts(user_id,author_name,title,body,category,image_url)
  values(current_user_id,trim(p_author_name),trim(p_title),trim(p_body),p_category,p_image_url)
  returning id into new_id;
  if current_user_id is null then
    insert into public.guest_post_secrets(post_id,password_hash)
    values(new_id, crypt(p_delete_password, gen_salt('bf')));
  end if;
  foreach tag_name in array coalesce(p_tag_names,'{}'::text[]) loop
    tag_group:=case when tag_name in ('全年龄','R15','R18') then '分级' when tag_name in ('角色死亡','刀','OOC','暴力','成人主题','剧透') then '预警' else '原作' end;
    insert into public.tags(name,group_name) values(tag_name,tag_group) on conflict(name,group_name) do nothing;
    insert into public.post_tags(post_id,tag_id) select new_id,id from public.tags where name=tag_name and group_name=tag_group on conflict do nothing;
  end loop;
  return new_id;
end;
$$;

create or replace function public.delete_guest_post(p_post_id bigint,p_delete_password text)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
declare stored_hash text;
begin
  select s.password_hash into stored_hash
  from public.guest_post_secrets s
  join public.posts p on p.id=s.post_id
  where s.post_id=p_post_id and p.user_id is null;
  if stored_hash is null or crypt(coalesce(p_delete_password,''),stored_hash)<>stored_hash then
    raise exception '删除密码错误，或该帖子不存在/不可删除';
  end if;
  delete from public.posts where id=p_post_id and user_id is null;
  return found;
end;
$$;

grant execute on function public.create_post_with_tags(text,text,text,text,text[],text,text) to anon,authenticated;
grant execute on function public.delete_guest_post(bigint,text) to anon,authenticated;
