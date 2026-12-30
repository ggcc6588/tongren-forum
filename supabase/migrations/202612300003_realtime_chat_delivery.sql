-- Enable instant private-message delivery through Supabase Realtime.
-- Safe to run more than once. Polling remains as a fallback if publication is unavailable.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'messages'
     ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

-- Keep inbox and per-conversation reads efficient as chat history grows.
create index if not exists messages_sender_created_idx
  on public.messages(sender_id, created_at desc);
create index if not exists messages_recipient_created_idx
  on public.messages(recipient_id, created_at desc);
create index if not exists messages_unread_recipient_idx
  on public.messages(recipient_id, created_at desc)
  where read_at is null;
