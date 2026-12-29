-- Chat message recall, per-user deletion and history export support.
-- Run once in Supabase SQL Editor.

alter table public.messages
  add column if not exists hidden_by_sender_at timestamptz,
  add column if not exists hidden_by_recipient_at timestamptz,
  add column if not exists recalled_at timestamptz;

-- Both participants may update only message-management/read-receipt columns.
drop policy if exists "message recipient mark read" on public.messages;
drop policy if exists "message participants manage" on public.messages;
create policy "message participants manage"
on public.messages for update to authenticated
using (auth.uid() = sender_id or auth.uid() = recipient_id)
with check (auth.uid() = sender_id or auth.uid() = recipient_id);

revoke update on public.messages from authenticated;
grant update (read_at, hidden_by_sender_at, hidden_by_recipient_at, recalled_at)
on public.messages to authenticated;
grant select, insert on public.messages to authenticated;
