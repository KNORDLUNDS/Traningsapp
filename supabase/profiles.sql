-- "Min träning": profiler och följare i Träningsappen.
-- Kör efter forum.sql: SQL Editor → New query → klistra in hela filen → Run.
--
-- Profilen hör till ditt konto (Supabase Auth, se README). Profilens id är kontots id,
-- och alla ändringar går via funktionerna längre ner, som kontrollerar vem som är inloggad (auth.uid()).

-- Från versionen innan inloggning (profilen hörde till telefonen, med en hemlig nyckel).
-- De profilerna går inte att koppla till konton, så de tas bort. Appen skapar dem igen när man loggat in.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles' and column_name = 'token_hash') then
    drop table if exists public.follows;
    drop table public.profiles cascade;
  end if;
end $$;
drop function if exists public._profile_token_ok(uuid, text);
drop function if exists public.save_profile(uuid, text, text, text, text, text[], boolean, jsonb);
drop function if exists public.set_follow(uuid, text, uuid, boolean);
drop function if exists public.delete_profile(uuid, text);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 500),
  goal text not null default '' check (char_length(goal) <= 200),
  sports text[] not null default '{}' check (cardinality(sports) <= 10),
  is_public boolean not null default false,
  summary jsonb check (summary is null or octet_length(summary::text) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_public_idx on public.profiles (is_public, updated_at desc);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create index if not exists follows_followee_idx on public.follows (followee_id);

-- Läsning: offentliga profiler syns för alla. Din egen profil syns alltid för dig.
alter table public.profiles enable row level security;
alter table public.follows enable row level security;

drop policy if exists "Offentliga profiler syns för alla" on public.profiles;
create policy "Offentliga profiler syns för alla" on public.profiles
  for select to anon, authenticated using (is_public or id = auth.uid());

-- Vem som följer vem är bara id:n. Namn syns bara för offentliga profiler (via policyn ovan).
drop policy if exists "Alla kan se följningar" on public.follows;
create policy "Alla kan se följningar" on public.follows
  for select to anon, authenticated using (true);

revoke all on public.profiles from anon, authenticated;
revoke all on public.follows from anon, authenticated;
grant select (id, name, bio, goal, sports, is_public, summary, created_at, updated_at) on public.profiles to anon, authenticated;
grant select on public.follows to anon, authenticated;

-- ---------- Funktioner som appen anropar (kräver inloggning) ----------

create or replace function public._me()
returns uuid
language plpgsql
stable
as $$
begin
  if auth.uid() is null then
    raise exception 'inte inloggad' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

-- Skapar eller uppdaterar din profil.
create or replace function public.save_profile(
  p_name text,
  p_bio text,
  p_goal text,
  p_sports text[],
  p_is_public boolean,
  p_summary jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public._me();
begin
  insert into public.profiles (id, name, bio, goal, sports, is_public, summary)
  values (me, p_name, coalesce(p_bio, ''), coalesce(p_goal, ''), coalesce(p_sports, '{}'), p_is_public, p_summary)
  on conflict (id) do update set
    name = excluded.name,
    bio = excluded.bio,
    goal = excluded.goal,
    sports = excluded.sports,
    is_public = excluded.is_public,
    summary = excluded.summary,
    updated_at = now();
  -- En privat profil kan inte ha följare.
  if not p_is_public then
    delete from public.follows where followee_id = me;
  end if;
end;
$$;

-- Följ eller sluta följa. Man kan bara börja följa offentliga profiler, och måste själv ha en profil.
create or replace function public.set_follow(p_followee uuid, p_follow boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public._me();
begin
  if p_follow then
    if not exists (select 1 from public.profiles where id = me) then
      raise exception 'skapa din profil först';
    end if;
    if not exists (select 1 from public.profiles where id = p_followee and is_public) then
      raise exception 'profilen är privat eller finns inte';
    end if;
    insert into public.follows (follower_id, followee_id) values (me, p_followee)
    on conflict do nothing;
  else
    delete from public.follows where follower_id = me and followee_id = p_followee;
  end if;
end;
$$;

-- Tar bort din profil och alla dina följningar. Kontot finns kvar.
create or replace function public.delete_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.profiles where id = public._me();
end;
$$;

-- Tar bort hela kontot (inloggningen). Profil och följningar försvinner med det (on delete cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  delete from auth.users where id = public._me();
end;
$$;

revoke all on function public._me() from public, anon;
revoke all on function public.save_profile(text, text, text, text[], boolean, jsonb) from public, anon;
revoke all on function public.set_follow(uuid, boolean) from public, anon;
revoke all on function public.delete_profile() from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public._me() to authenticated;
grant execute on function public.save_profile(text, text, text, text[], boolean, jsonb) to authenticated;
grant execute on function public.set_follow(uuid, boolean) to authenticated;
grant execute on function public.delete_profile() to authenticated;
grant execute on function public.delete_my_account() to authenticated;
