-- Forumet i Träningsappen.
-- Kör hela filen i Supabase: SQL Editor → New query → klistra in → Run.

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  forum_id text not null check (char_length(forum_id) between 1 and 40),
  parent_id uuid references public.forum_posts (id) on delete cascade,
  author text not null check (char_length(author) between 1 and 40),
  title text check (title is null or char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 4000),
  workout jsonb,
  created_at timestamptz not null default now(),
  -- En tråd har rubrik, ett svar har det inte.
  constraint thread_has_title check ((parent_id is null) = (title is not null))
);

create index if not exists forum_posts_forum_idx on public.forum_posts (forum_id, created_at desc);
create index if not exists forum_posts_parent_idx on public.forum_posts (parent_id, created_at);

-- Alla som har appen får läsa och skriva, men inte ändra eller ta bort andras inlägg.
alter table public.forum_posts enable row level security;

drop policy if exists "Alla kan läsa forumet" on public.forum_posts;
create policy "Alla kan läsa forumet" on public.forum_posts
  for select to anon, authenticated using (true);

drop policy if exists "Alla kan skriva i forumet" on public.forum_posts;
create policy "Alla kan skriva i forumet" on public.forum_posts
  for insert to anon, authenticated with check (true);

grant select, insert on public.forum_posts to anon, authenticated;
