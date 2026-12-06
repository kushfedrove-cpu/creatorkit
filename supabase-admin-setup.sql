-- CreatorKit payment review + admin setup
-- Run this whole file in Supabase Dashboard > SQL Editor.
create table if not exists public.ck_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.ck_admins enable row level security;
drop policy if exists "Admins can read own admin row" on public.ck_admins;
create policy "Admins can read own admin row" on public.ck_admins
  for select to authenticated using (user_id = auth.uid());

create table if not exists public.ck_payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  plan text not null check (plan in ('pro','premium')),
  amount integer not null check ((plan = 'pro' and amount = 199) or (plan = 'premium' and amount = 499)),
  transaction_reference text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id)
);
alter table public.ck_payment_requests enable row level security;
create unique index if not exists ck_payment_requests_unique_reference on public.ck_payment_requests (transaction_reference);
drop policy if exists "Users create own payment requests" on public.ck_payment_requests;
create policy "Users create own payment requests" on public.ck_payment_requests
  for insert to authenticated with check (
    user_id = auth.uid() and status = 'pending'
    and (auth.jwt() ->> 'email') = email
  );
drop policy if exists "Users and admins read payment requests" on public.ck_payment_requests;
create policy "Users and admins read payment requests" on public.ck_payment_requests
  for select to authenticated using (
    user_id = auth.uid() or exists (select 1 from public.ck_admins a where a.user_id = auth.uid())
  );

create table if not exists public.ck_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('pro','premium')),
  active_until timestamptz not null,
  updated_at timestamptz not null default now()
);
alter table public.ck_subscriptions enable row level security;
drop policy if exists "Users and admins read subscriptions" on public.ck_subscriptions;
create policy "Users and admins read subscriptions" on public.ck_subscriptions
  for select to authenticated using (
    user_id = auth.uid() or exists (select 1 from public.ck_admins a where a.user_id = auth.uid())
  );

create or replace function public.ck_review_payment(p_request_id uuid, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.ck_payment_requests%rowtype;
begin
  if not exists (select 1 from public.ck_admins a where a.user_id = auth.uid()) then
    raise exception 'Not authorized';
  end if;
  select * into req from public.ck_payment_requests where id = p_request_id for update;
  if not found then raise exception 'Payment request not found'; end if;
  if req.status <> 'pending' then raise exception 'This request has already been reviewed'; end if;

  update public.ck_payment_requests
    set status = case when p_approve then 'approved' else 'rejected' end,
        reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_request_id;

  if p_approve then
    insert into public.ck_subscriptions(user_id, plan, active_until, updated_at)
    values (req.user_id, req.plan, now() + interval '30 days', now())
    on conflict (user_id) do update
      set plan = excluded.plan,
          active_until = greatest(public.ck_subscriptions.active_until, now()) + interval '30 days',
          updated_at = now();
  end if;
end;
$$;
revoke all on function public.ck_review_payment(uuid, boolean) from public;
grant execute on function public.ck_review_payment(uuid, boolean) to authenticated;

-- ADMIN SETUP (do this after running the script):
-- 1) Find your signed-up account:
-- select id, email from auth.users where email = 'YOUR_LOGIN_EMAIL';
-- 2) Copy its id, then run:
-- insert into public.ck_admins(user_id) values ('PASTE-YOUR-USER-UUID-HERE');
-- Never put a service_role key in website code.
