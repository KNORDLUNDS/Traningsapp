-- Premium (99 kr/månad) i Träningsappen.
-- Kör efter profiles.sql: SQL Editor → New query → klistra in hela filen → Run.
--
-- En rad per konto som har eller har haft Premium. Appen kan bara LÄSA sin egen rad.
-- Raderna skrivs av servern (service role), t.ex. av en webhook när App Store/Google Play
-- meddelar ett köp, en förnyelse eller en uppsägning. Ingen kan ge sig själv Premium från appen.

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null check (status in ('active', 'canceled', 'billing_issue', 'expired')),
  product_id text not null default 'premium_monthly',
  store text not null check (store in ('app_store', 'play_store', 'manual')),
  current_period_end timestamptz not null,
  will_renew boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

drop policy if exists "Man ser bara sin egen prenumeration" on public.subscriptions;
create policy "Man ser bara sin egen prenumeration" on public.subscriptions
  for select to authenticated using (user_id = auth.uid());

revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;

-- Har kontot Premium just nu? Kan användas i andra tabellers regler, t.ex.
--   create policy ... using (public.is_premium());
-- "canceled" betyder uppsagd men betald perioden ut, "billing_issue" ger några dagars nåd från butiken.
create or replace function public.is_premium(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = uid
      and s.status <> 'expired'
      and s.current_period_end > now()
  );
$$;

revoke all on function public.is_premium(uuid) from public, anon;
grant execute on function public.is_premium(uuid) to authenticated;

-- Ge någon Premium för hand (t.ex. dig själv eller en testare), i SQL Editor:
--   insert into public.subscriptions (user_id, status, store, current_period_end, will_renew)
--   values ('<kontots id från Authentication → Users>', 'active', 'manual', now() + interval '1 year', false)
--   on conflict (user_id) do update set status = excluded.status, current_period_end = excluded.current_period_end;
