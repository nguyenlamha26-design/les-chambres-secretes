-- Statistiques de visites (à coller une seule fois dans Supabase > SQL Editor > Run).
-- Les statistiques ne sont visibles que par le compte « lamha_26 » : connecte-toi avec ce compte puis ouvre le site avec #thongke.
-- Le site n'envoie qu'un identifiant anonyme tiré au hasard dans le navigateur : ni nom, ni adresse IP, ni cookie publicitaire.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.visits (
  day date not null default current_date,
  vid text not null check (char_length(vid) between 8 and 40),
  page text not null check (char_length(page) between 1 and 60),
  lang text not null default '' check (char_length(lang) <= 5),
  device text not null default '' check (char_length(device) <= 10),
  hits integer not null default 1,
  primary key (day, vid, page)
);
create index if not exists visits_day on public.visits (day);
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;

-- Les statistiques ne sont lisibles que par le compte joueur « lamha_26 » (connecté sur le site).
drop function if exists public.mt_stats(text);
drop table if exists public.site_admin;

-- Une visite : une ligne par visiteur, par page et par jour (les visites répétées augmentent hits)
create or replace function public.mt_visit(p_vid text, p_page text, p_lang text, p_device text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_vid is null or p_vid !~ '^[a-z0-9]{8,40}$' or p_page is null or p_page !~ '^[a-z0-9:_-]{1,60}$' then return; end if;
  insert into visits (vid, page, lang, device) values (p_vid, p_page, left(coalesce(p_lang, ''), 5), left(coalesce(p_device, ''), 10))
    on conflict (day, vid, page) do update set hits = least(visits.hits + 1, 500);
end $$;

-- Lecture des statistiques : seulement pour le compte « lamha_26 », avec un jeton de connexion valide
create or replace function public.mt_stats(p_user text, p_tok text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if lower(btrim(coalesce(p_user, ''))) <> 'lamha_26' then return jsonb_build_object('ok', false, 'err', 'only'); end if;
  if not exists (select 1 from players where username = 'lamha_26' and encode(digest(coalesce(p_tok, ''), 'sha256'), 'hex') = any(tokens)) then
    return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  return jsonb_build_object('ok', true,
    'today', (select count(distinct vid) from visits where day = current_date and page = 'site'),
    'week', (select count(distinct vid) from visits where day > current_date - 7 and page = 'site'),
    'month', (select count(distinct vid) from visits where day > current_date - 30 and page = 'site'),
    'all', (select count(distinct vid) from visits where page = 'site'),
    'views', (select coalesce(sum(hits), 0) from visits where day > current_date - 30 and page = 'site'),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'v', v, 'h', h) order by d), '[]'::jsonb) from (
      select day as d, count(distinct vid) as v, sum(hits) as h from visits where page = 'site' and day > current_date - 30 group by day) s),
    'top', (select coalesce(jsonb_agg(jsonb_build_object('p', p, 'v', v, 'h', h) order by v desc, h desc), '[]'::jsonb) from (
      select page as p, count(distinct vid) as v, sum(hits) as h from visits where page <> 'site' and day > current_date - 30 group by page order by 2 desc, 3 desc limit 25) s),
    'langs', (select coalesce(jsonb_object_agg(l, v), '{}'::jsonb) from (
      select lang as l, count(distinct vid) as v from visits where page = 'site' and day > current_date - 30 group by lang) s),
    'devices', (select coalesce(jsonb_object_agg(dv, v), '{}'::jsonb) from (
      select device as dv, count(distinct vid) as v from visits where page = 'site' and day > current_date - 30 group by device) s));
end $$;

revoke all on function public.mt_visit(text, text, text, text), public.mt_stats(text, text) from public;
grant execute on function public.mt_visit(text, text, text, text), public.mt_stats(text, text) to anon, authenticated;
