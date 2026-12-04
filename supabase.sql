-- Table du classement des Chambres Secrètes (à exécuter une fois dans Supabase › SQL Editor).
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  scenario text not null check (char_length(scenario) <= 20),
  level smallint not null check (level between 0 and 2),
  seconds integer not null check (seconds between 1 and 3600),
  hints smallint not null default 0 check (hints between 0 and 20),
  created_at timestamptz not null default now()
);

create index if not exists scores_rank on public.scores (scenario, level, seconds, hints);

-- Tout le monde peut lire le classement et y ajouter un score, mais personne ne peut modifier ni effacer.
alter table public.scores enable row level security;
drop policy if exists "lecture publique" on public.scores;
create policy "lecture publique" on public.scores for select to anon using (true);
drop policy if exists "ajout public" on public.scores;
create policy "ajout public" on public.scores for insert to anon with check (true);

-- Les nouveaux projets Supabase ne donnent plus de droits par défaut au rôle public : on autorise seulement lire et ajouter.
grant select, insert on public.scores to anon;
grant usage, select on sequence public.scores_id_seq to anon;

-- ---------------------------------------------------------------------------
-- Commentaires des joueurs (section en bas du menu). À exécuter une fois, comme ci-dessus.
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  message text not null check (char_length(message) between 3 and 600),
  scenario text check (scenario is null or char_length(scenario) <= 20),
  rating smallint check (rating is null or rating between 1 and 5),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists comments_recent on public.comments (created_at desc);

-- Tout le monde peut lire les commentaires visibles et en publier un ; personne ne peut modifier ni effacer.
-- Pour masquer un message : Table Editor › comments › mettre « hidden » à true (ou supprimer la ligne).
alter table public.comments enable row level security;
drop policy if exists "lecture publique" on public.comments;
create policy "lecture publique" on public.comments for select to anon using (hidden = false);
drop policy if exists "ajout public" on public.comments;
create policy "ajout public" on public.comments for insert to anon with check (hidden = false);

grant select (name, message, scenario, rating, hidden, created_at) on public.comments to anon;
grant insert (name, message, scenario, rating) on public.comments to anon;
grant usage, select on sequence public.comments_id_seq to anon;

-- ---------------------------------------------------------------------------
-- Comptes joueurs : un pseudo + un code secret pour retrouver sa progression sur n'importe quel appareil.
-- À exécuter une fois, comme ci-dessus. La table n'est jamais lisible directement : on passe par les fonctions
-- mt_register / mt_login / mt_load / mt_save / mt_logout, qui vérifient le code (haché avec bcrypt) ou le jeton de session.
-- Après 5 codes faux de suite, le compte est bloqué 10 minutes.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.players (
  username text primary key check (username ~ '^[a-z0-9_.-]{3,20}$'),
  pass_hash text not null,
  tokens text[] not null default '{}',
  data jsonb not null default '{}'::jsonb,
  fails smallint not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.players enable row level security;
revoke all on public.players from anon, authenticated;

create or replace function public.mt_register(p_user text, p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(btrim(p_user)); t text;
begin
  if u !~ '^[a-z0-9_.-]{3,20}$' then return jsonb_build_object('ok', false, 'err', 'name'); end if;
  if p_code is null or char_length(p_code) < 4 or char_length(p_code) > 32 then return jsonb_build_object('ok', false, 'err', 'code'); end if;
  if exists (select 1 from players where username = u) then return jsonb_build_object('ok', false, 'err', 'taken'); end if;
  t := encode(gen_random_bytes(24), 'hex');
  insert into players (username, pass_hash, tokens) values (u, crypt(p_code, gen_salt('bf', 8)), array[encode(digest(t, 'sha256'), 'hex')]);
  return jsonb_build_object('ok', true, 'tok', t, 'user', u, 'at', extract(epoch from now()));
end $$;

create or replace function public.mt_login(p_user text, p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(btrim(p_user)); r players; t text;
begin
  select * into r from players where username = u for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'nouser'); end if;
  if r.locked_until is not null and r.locked_until > now() then return jsonb_build_object('ok', false, 'err', 'locked'); end if;
  if p_code is null or crypt(p_code, r.pass_hash) <> r.pass_hash then
    update players set fails = case when fails >= 4 then 0 else fails + 1 end,
      locked_until = case when fails >= 4 then now() + interval '10 minutes' else locked_until end
      where username = u;
    return jsonb_build_object('ok', false, 'err', 'bad');
  end if;
  t := encode(gen_random_bytes(24), 'hex');
  update players set fails = 0, locked_until = null, tokens = (array[encode(digest(t, 'sha256'), 'hex')] || tokens)[1:5] where username = u;
  return jsonb_build_object('ok', true, 'tok', t, 'user', u, 'data', r.data, 'at', extract(epoch from r.updated_at));
end $$;

create or replace function public.mt_load(p_user text, p_tok text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r players;
begin
  select * into r from players where username = lower(btrim(p_user)) and encode(digest(coalesce(p_tok, ''), 'sha256'), 'hex') = any(tokens);
  if not found then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  return jsonb_build_object('ok', true, 'data', r.data, 'at', extract(epoch from r.updated_at));
end $$;

create or replace function public.mt_save(p_user text, p_tok text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare n timestamptz := now();
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 300000 then return jsonb_build_object('ok', false, 'err', 'big'); end if;
  update players set data = p_data, updated_at = n
    where username = lower(btrim(p_user)) and encode(digest(coalesce(p_tok, ''), 'sha256'), 'hex') = any(tokens);
  if not found then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  return jsonb_build_object('ok', true, 'at', extract(epoch from n));
end $$;

create or replace function public.mt_logout(p_user text, p_tok text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  update players set tokens = array_remove(tokens, encode(digest(coalesce(p_tok, ''), 'sha256'), 'hex')) where username = lower(btrim(p_user));
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.mt_register(text, text), public.mt_login(text, text), public.mt_load(text, text), public.mt_save(text, text, jsonb), public.mt_logout(text, text) from public;
grant execute on function public.mt_register(text, text), public.mt_login(text, text), public.mt_load(text, text), public.mt_save(text, text, jsonb), public.mt_logout(text, text) to anon, authenticated;
