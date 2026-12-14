-- CreatorKit AI Chat history
create table if not exists public.creator_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists creator_chat_sessions_user_updated_idx
  on public.creator_chat_sessions (user_id, updated_at desc);
alter table public.creator_chat_sessions enable row level security;
drop policy if exists "Users can view their own creator chats" on public.creator_chat_sessions;
create policy "Users can view their own creator chats"
  on public.creator_chat_sessions for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "Users can create their own creator chats" on public.creator_chat_sessions;
create policy "Users can create their own creator chats"
  on public.creator_chat_sessions for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Users can update their own creator chats" on public.creator_chat_sessions;
create policy "Users can update their own creator chats"
  on public.creator_chat_sessions for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own creator chats" on public.creator_chat_sessions;
create policy "Users can delete their own creator chats"
  on public.creator_chat_sessions for delete to authenticated
  using (auth.uid() = user_id);
