-- =====================================================================
-- KÄKI – Datenbank-Schema für Supabase
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
-- Kann gefahrlos erneut ausgeführt werden.
-- =====================================================================

-- ---------- Einladungscodes ----------
create table if not exists public.invite_codes (
  code text primary key,
  uses_left int not null default 50,
  created_at timestamptz not null default now()
);
alter table public.invite_codes enable row level security;
-- keine Policies: nur der Server (Trigger) liest diese Tabelle

-- ---------- Profile ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);

-- Neues Konto: Einladungscode prüfen und Profil anlegen
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(new.raw_user_meta_data ->> 'invite', '')));
  v_name text := trim(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_left int;
begin
  select uses_left into v_left from public.invite_codes where code = v_code for update;
  if v_left is null or v_left <= 0 then
    raise exception 'INVITE_INVALID';
  end if;
  update public.invite_codes set uses_left = uses_left - 1 where code = v_code;

  if v_name = '' then
    v_name := split_part(new.email, '@', 1);
  end if;
  v_name := left(regexp_replace(v_name, '[^A-Za-z0-9ÄÖÜäöüß_.-]', '', 'g'), 24);
  if v_name = '' then v_name := 'kaeker'; end if;
  if exists (select 1 from public.profiles where username = v_name) then
    v_name := v_name || floor(random() * 9000 + 1000)::int;
  end if;

  insert into public.profiles (id, username) values (new.id, v_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Konto selbst löschen (DSGVO)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Bilder löscht die App vorher selbst über die Storage-API
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- Beiträge ----------
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  cat text not null default 'alltag' check (cat in ('alltag', 'artwork')),
  title text not null default 'Ohne Titel' check (char_length(title) <= 80),
  image_path text not null,
  bristol int not null check (bristol between 1 and 7),
  thick int not null check (thick between 1 and 100),
  color text not null,
  state text not null check (state in ('fest', 'weich', 'breiig', 'flüssig')),
  place text not null,
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;

drop policy if exists "posts read" on public.posts;
create policy "posts read" on public.posts for select to authenticated using (true);
drop policy if exists "posts insert own" on public.posts;
create policy "posts insert own" on public.posts for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "posts delete own" on public.posts;
create policy "posts delete own" on public.posts for delete to authenticated using (user_id = auth.uid());

-- ---------- Bewertungen ----------
create table if not exists public.ratings (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  overall numeric(3, 1) not null check (overall > 0 and overall <= 5),
  form numeric(2, 1) check (form between 0 and 5),
  farbe numeric(2, 1) check (farbe between 0 and 5),
  geruch numeric(2, 1) check (geruch between 0 and 5),
  konsistenz numeric(2, 1) check (konsistenz between 0 and 5),
  design numeric(2, 1) check (design between 0 and 5),
  bristol int check (bristol between 1 and 7),
  thick int check (thick between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.ratings enable row level security;

drop policy if exists "ratings read" on public.ratings;
create policy "ratings read" on public.ratings for select to authenticated using (true);
drop policy if exists "ratings insert own" on public.ratings;
create policy "ratings insert own" on public.ratings for insert to authenticated with check (user_id = auth.uid());

-- ---------- Kommentare ----------
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;

drop policy if exists "comments read" on public.comments;
create policy "comments read" on public.comments for select to authenticated using (true);
drop policy if exists "comments insert own" on public.comments;
create policy "comments insert own" on public.comments for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "comments delete own" on public.comments;
create policy "comments delete own" on public.comments for delete to authenticated using (user_id = auth.uid());

-- ---------- Reaktionen ----------
create table if not exists public.reactions (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('respekt', 'lachen', 'uff')),
  primary key (post_id, user_id)
);
alter table public.reactions enable row level security;

drop policy if exists "reactions read" on public.reactions;
create policy "reactions read" on public.reactions for select to authenticated using (true);
drop policy if exists "reactions write own" on public.reactions;
create policy "reactions write own" on public.reactions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Favoriten (nur für einen selbst sichtbar) ----------
create table if not exists public.favorites (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (post_id, user_id)
);
alter table public.favorites enable row level security;

drop policy if exists "favorites own" on public.favorites;
create policy "favorites own" on public.favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Private Notizen (nur für einen selbst sichtbar) ----------
create table if not exists public.notes (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) <= 2000),
  primary key (post_id, user_id)
);
alter table public.notes enable row level security;

drop policy if exists "notes own" on public.notes;
create policy "notes own" on public.notes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Meldungen (lesen nur im Supabase-Dashboard) ----------
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason text not null default 'unpassend',
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;

drop policy if exists "reports insert own" on public.reports;
create policy "reports insert own" on public.reports for insert to authenticated with check (user_id = auth.uid());

-- ---------- Blockieren ----------
create table if not exists public.blocks (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  primary key (user_id, blocked_id)
);
alter table public.blocks enable row level security;

drop policy if exists "blocks own" on public.blocks;
create policy "blocks own" on public.blocks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Übersicht pro Beitrag ----------
create or replace view public.post_stats
with (security_invoker = true) as
select
  p.*,
  pr.username,
  coalesce(r.votes, 0) as votes,
  coalesce(r.avg_overall, 0) as avg_overall,
  r.avg_design,
  r.avg_geruch,
  coalesce(r.avg_bristol, p.bristol) as avg_bristol,
  coalesce(r.avg_thick, p.thick) as avg_thick,
  coalesce(c.n, 0) as comment_count,
  coalesce(x.respekt, 0) as respekt,
  coalesce(x.lachen, 0) as lachen,
  coalesce(x.uff, 0) as uff
from public.posts p
join public.profiles pr on pr.id = p.user_id
left join (
  select post_id, count(*) as votes, avg(overall) as avg_overall, avg(design) as avg_design,
         avg(nullif(geruch, 0)) as avg_geruch, avg(bristol) as avg_bristol, avg(thick) as avg_thick
  from public.ratings group by post_id
) r on r.post_id = p.id
left join (select post_id, count(*) as n from public.comments group by post_id) c on c.post_id = p.id
left join (
  select post_id,
         count(*) filter (where kind = 'respekt') as respekt,
         count(*) filter (where kind = 'lachen') as lachen,
         count(*) filter (where kind = 'uff') as uff
  from public.reactions group by post_id
) x on x.post_id = p.id;

grant select on public.post_stats to authenticated;

-- ---------- Bildspeicher ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posts', 'posts', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];

drop policy if exists "posts upload own folder" on storage.objects;
create policy "posts upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'posts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "posts delete own files" on storage.objects;
create policy "posts delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'posts' and owner = auth.uid());

-- ---------- Erster Einladungscode ----------
-- Den Code gerne ändern; Großbuchstaben, wird beim Registrieren abgefragt.
insert into public.invite_codes (code, uses_left) values ('KAEKI2026', 30)
on conflict (code) do nothing;

-- ---------- Rechte für angemeldete Nutzer ----------
-- Neue Supabase-Projekte vergeben diese nicht mehr automatisch.
-- Was jemand wirklich darf, regeln weiterhin die Policies (Row Level Security) oben.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.delete_my_account() to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
