-- Statistiques de visites (à coller une seule fois dans Supabase > SQL Editor > Run).
-- 1) Remplace DOI-MA-NAY plus bas par un code secret de ton choix (8 caractères ou plus).
-- 2) Lance tout le script. Tu pourras relancer ce script plus tard pour changer le code.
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

create table if not exists public.site_admin (
  id smallint primary key default 1 check (id = 1),
  code_hash text not null,
  fails smallint not null default 0,
  locked_until timestamptz
);
alter table public.site_admin enable row level security;
revoke all on public.site_admin from anon, authenticated;

-- Ton code secret pour voir les statistiques (remplace DOI-MA-NAY avant de lancer) :
insert into public.site_admin (id, code_hash) values (1, extensions.crypt('DOI-MA-NAY', extensions.gen_salt('bf', 8)))
  on conflict (id) do update set code_hash = excluded.code_hash, fails = 0, locked_until = null;

-- Une visite : une ligne par visiteur, par page et par jour (les visites répétées augmentent hits)
create or replace function public.mt_visit(p_vid text, p_page text, p_lang text, p_device text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_vid is null or p_vid !~ '^[a-z0-9]{8,40}$' or p_page is null or p_page !~ '^[a-z0-9:_-]{1,60}$' then return; end if;
  insert into visits (vid, page, lang, device) values (p_vid, p_page, left(coalesce(p_lang, ''), 5), left(coalesce(p_device, ''), 10))
    on conflict (day, vid, page) do update set hits = least(visits.hits + 1, 500);
end $$;

-- Lecture des statistiques, seulement avec le bon code (5 erreurs : bloqué 10 minutes)
create or replace function public.mt_stats(p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a site_admin;
begin
  select * into a from site_admin where id = 1 for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'setup'); end if;
  if a.locked_until is not null and a.locked_until > now() then return jsonb_build_object('ok', false, 'err', 'locked'); end if;
  if p_code is null or crypt(p_code, a.code_hash) <> a.code_hash then
    update site_admin set fails = case when fails >= 4 then 0 else fails + 1 end,
      locked_until = case when fails >= 4 then now() + interval '10 minutes' else locked_until end where id = 1;
    return jsonb_build_object('ok', false, 'err', 'bad');
  end if;
  update site_admin set fails = 0 where id = 1;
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

revoke all on function public.mt_visit(text, text, text, text), public.mt_stats(text) from public;
grant execute on function public.mt_visit(text, text, text, text), public.mt_stats(text) to anon, authenticated;
