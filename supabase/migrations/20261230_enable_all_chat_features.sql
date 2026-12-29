-- Run once in Supabase SQL Editor to enable all private-chat features.

-- Read receipts
alter table public.messages add column if not exists read_at timestamptz;
drop policy if exists "message recipient mark read" on public.messages;
create policy "message recipient mark read"
on public.messages for update to authenticated
using (auth.uid() = recipient_id)
with check (auth.uid() = recipient_id);
grant select, insert, update on public.messages to authenticated;

-- Private attachment and voice-message storage
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'message-files','message-files',false,15728640,
  array[
    'image/jpeg','image/png','image/webp','image/gif',
    'application/pdf','text/plain','application/zip',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'audio/webm','audio/mp4','audio/ogg','audio/mpeg'
  ]
)
on conflict(id) do update set
  public=false,
  file_size_limit=15728640,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "message attachments owner upload" on storage.objects;
create policy "message attachments owner upload"
on storage.objects for insert to authenticated
with check (
  bucket_id='message-files'
  and (storage.foldername(name))[1]=auth.uid()::text
);

drop policy if exists "message attachments participants read" on storage.objects;
create policy "message attachments participants read"
on storage.objects for select to authenticated
using (
  bucket_id='message-files'
  and exists (
    select 1 from public.messages m
    where m.body like 'ATTACHMENT:%'
      and (m.sender_id=auth.uid() or m.recipient_id=auth.uid())
      and m.body like '%' || name || '%'
  )
);
