-- "Min träning": profiler och följare i Träningsappen.
-- Kör efter forum.sql: SQL Editor → New query → klistra in hela filen → Run.
--
-- Det finns ingen inloggning ännu. Varje telefon skapar ett eget id och en hemlig nyckel.
-- Servern sparar bara en hash av nyckeln, och den krävs för att ändra profilen eller följa någon.
-- Därför går alla ändringar via funktionerna längre ner, inte direkt mot tabellerna.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 500),
  goal text not null default '' check (char_length(goal) <= 200),
  sports text[] not null default '{}' check (cardinality(sports) <= 10),
  is_public boolean not null default false,
  summary jsonb check (summary is null or octet_length(summary::text) <= 20000),
  token_hash text not null,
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

-- Läsning: bara offentliga profiler syns. Hashen av nyckeln går aldrig att läsa.
alter table public.profiles enable row level security;
alter table public.follows enable row level security;

drop policy if exists "Offentliga profiler syns för alla" on public.profiles;
create policy "Offentliga profiler syns för alla" on public.profiles
  for select to anon, authenticated using (is_public);

-- Vem som följer vem är bara id:n. Namn syns bara för offentliga profiler (via policyn ovan).
drop policy if exists "Alla kan se följningar" on public.follows;
create policy "Alla kan se följningar" on public.follows
  for select to anon, authenticated using (true);

revoke all on public.profiles from anon, authenticated;
revoke all on public.follows from anon, authenticated;
grant select (id, name, bio, goal, sports, is_public, summary, created_at, updated_at) on public.profiles to anon, authenticated;
grant select on public.follows to anon, authenticated;

-- ---------- Funktioner som appen anropar ----------

create or replace function public._profile_token_ok(p_id uuid, p_token text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1 from public.profiles
    where id = p_id and token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
  );
$$;

-- Skapar eller uppdaterar din profil.
create or replace function public.save_profile(
  p_id uuid,
  p_token text,
  p_name text,
  p_bio text,
  p_goal text,
  p_sports text[],
  p_is_public boolean,
  p_summary jsonb
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or char_length(p_token) < 32 then
    raise exception 'ogiltig nyckel';
  end if;

  if exists (select 1 from public.profiles where id = p_id) then
    if not public._profile_token_ok(p_id, p_token) then
      raise exception 'fel nyckel' using errcode = '42501';
    end if;
    update public.profiles set
      name = p_name,
      bio = coalesce(p_bio, ''),
      goal = coalesce(p_goal, ''),
      sports = coalesce(p_sports, '{}'),
      is_public = p_is_public,
      summary = p_summary,
      updated_at = now()
    where id = p_id;
    -- En privat profil kan inte ha följare.
    if not p_is_public then
      delete from public.follows where followee_id = p_id;
    end if;
  else
    insert into public.profiles (id, name, bio, goal, sports, is_public, summary, token_hash)
    values (p_id, p_name, coalesce(p_bio, ''), coalesce(p_goal, ''), coalesce(p_sports, '{}'), p_is_public, p_summary,
            encode(extensions.digest(p_token, 'sha256'), 'hex'));
  end if;
end;
$$;

-- Följ eller sluta följa. Man kan bara börja följa offentliga profiler.
create or replace function public.set_follow(p_follower uuid, p_token text, p_followee uuid, p_follow boolean)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._profile_token_ok(p_follower, p_token) then
    raise exception 'fel nyckel' using errcode = '42501';
  end if;

  if p_follow then
    if not exists (select 1 from public.profiles where id = p_followee and is_public) then
      raise exception 'profilen är privat eller finns inte';
    end if;
    insert into public.follows (follower_id, followee_id) values (p_follower, p_followee)
    on conflict do nothing;
  else
    delete from public.follows where follower_id = p_follower and followee_id = p_followee;
  end if;
end;
$$;

-- Tar bort din profil och alla dina följningar.
create or replace function public.delete_profile(p_id uuid, p_token text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._profile_token_ok(p_id, p_token) then
    raise exception 'fel nyckel' using errcode = '42501';
  end if;
  delete from public.profiles where id = p_id;
end;
$$;

revoke all on function public._profile_token_ok(uuid, text) from public, anon, authenticated;
revoke all on function public.save_profile(uuid, text, text, text, text, text[], boolean, jsonb) from public;
revoke all on function public.set_follow(uuid, text, uuid, boolean) from public;
revoke all on function public.delete_profile(uuid, text) from public;
grant execute on function public.save_profile(uuid, text, text, text, text, text[], boolean, jsonb) to anon, authenticated;
grant execute on function public.set_follow(uuid, text, uuid, boolean) to anon, authenticated;
grant execute on function public.delete_profile(uuid, text) to anon, authenticated;
