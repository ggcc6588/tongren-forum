-- Run this once in Supabase SQL Editor to enable private-message read status.
alter table public.messages add column if not exists read_at timestamptz;

drop policy if exists "message recipient mark read" on public.messages;
create policy "message recipient mark read"
on public.messages
for update
to authenticated
using (auth.uid() = recipient_id)
with check (auth.uid() = recipient_id);

grant select, insert, update on public.messages to authenticated;
