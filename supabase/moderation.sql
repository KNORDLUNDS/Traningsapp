-- Moderering av forumet: bara inloggade får skriva, man kan ta bort sina egna inlägg,
-- och olämpliga inlägg kan anmälas.
-- Kör efter forum.sql och profiles.sql: SQL Editor → New query → klistra in hela filen → Run.
--
-- App Store (riktlinje 1.2) och Google Play kräver att appar med innehåll från användare har
-- ett sätt att anmäla inlägg, blockera personer och att någon granskar anmälningarna.

-- Vem som skrev inlägget. Fylls i automatiskt av databasen, appen kan inte välja.
alter table public.forum_posts
  add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();

create index if not exists forum_posts_user_idx on public.forum_posts (user_id);

-- Bara inloggade får skriva, och bara i eget namn.
drop policy if exists "Alla kan skriva i forumet" on public.forum_posts;
drop policy if exists "Inloggade kan skriva i forumet" on public.forum_posts;
create policy "Inloggade kan skriva i forumet" on public.forum_posts
  for insert to authenticated with check (user_id = auth.uid());

-- Man får ta bort sina egna inlägg.
drop policy if exists "Ta bort egna inlägg" on public.forum_posts;
create policy "Ta bort egna inlägg" on public.forum_posts
  for delete to authenticated using (user_id = auth.uid());

revoke insert on public.forum_posts from anon;
grant select on public.forum_posts to anon, authenticated;
grant insert, delete on public.forum_posts to authenticated;

-- Anmälningar. Appen kan bara skapa dem, inte läsa dem. Ni läser dem i Table Editor.
create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts (id) on delete cascade,
  reporter uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text not null check (reason in ('spam', 'krankande', 'olampligt', 'farligt_rad', 'annat')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  unique (post_id, reporter)
);

alter table public.forum_reports enable row level security;

drop policy if exists "Inloggade kan anmäla" on public.forum_reports;
create policy "Inloggade kan anmäla" on public.forum_reports
  for insert to authenticated with check (reporter = auth.uid());

grant insert on public.forum_reports to authenticated;

-- Översikt för moderering: inlägg med minst en anmälan, flest först.
-- Öppna den i SQL Editor:  select * from public.forum_reported;
-- Ta bort ett inlägg:       delete from public.forum_posts where id = '<id>';
-- Markera som granskat:     update public.forum_reports set handled_at = now() where post_id = '<id>';
create or replace view public.forum_reported with (security_invoker = true) as
select p.id, p.forum_id, p.author, p.user_id, p.title, p.body, p.created_at,
       count(r.id) as reports,
       array_agg(distinct r.reason) as reasons,
       max(r.created_at) as last_report
from public.forum_posts p
join public.forum_reports r on r.post_id = p.id and r.handled_at is null
group by p.id
order by reports desc, last_report desc;

revoke all on public.forum_reported from anon, authenticated;
