-- Tanara Phase-0 schema (see tanara_BluePrint.md Part D2/E).
-- Child data is minimized: nickname + birth month only. No PII, no photos.
-- Parents authenticate; children never do. RLS isolates each family.

-- ---------- content (publicly readable, service-managed writes) ----------
create table if not exists domains (
  id          text primary key,
  name_i18n   jsonb       not null,
  icon        text,
  sort_order  int         not null default 0
);

create table if not exists lessons (
  id              text primary key,
  domain_id       text        not null references domains(id) on delete cascade,
  engine          text        not null check (engine in ('explore','match','sort','count','trace','story')),
  min_age_months  int         not null check (min_age_months between 12 and 36),
  title_i18n      jsonb       not null,
  sort_order      int         not null default 0,
  status          text        not null default 'draft' check (status in ('draft','published')),
  config          jsonb       not null default '{}'::jsonb,
  created_at      timestamptz not null default now()
);

create table if not exists lesson_items (
  id          text    primary key,
  lesson_id   text    not null references lessons(id) on delete cascade,
  image_path  text,
  audio_path  text,
  label_i18n  jsonb   not null,
  color       text,
  sort_order  int     not null default 0
);

-- ---------- families (private per parent) ----------
create table if not exists profiles (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid not null unique references auth.users(id) on delete cascade,
  display_name  text,
  created_at    timestamptz not null default now()
);

create table if not exists children (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references profiles(id) on delete cascade,
  nickname      text not null,
  birth_month   date,                 -- month only; no exact birthdate stored
  created_at    timestamptz not null default now()
);

create table if not exists progress (
  id              uuid primary key default gen_random_uuid(),
  child_id        uuid not null references children(id) on delete cascade,
  lesson_id       text not null references lessons(id) on delete cascade,
  plays           int  not null default 0,
  last_played_at  timestamptz,
  unique (child_id, lesson_id)
);

create table if not exists settings (
  child_id        uuid primary key references children(id) on delete cascade,
  daily_limit_min int  not null default 15,
  language        text not null default 'en',
  reduce_motion   boolean not null default false
);

-- ---------- row-level security ----------
alter table domains       enable row level security;
alter table lessons       enable row level security;
alter table lesson_items  enable row level security;
alter table profiles      enable row level security;
alter table children      enable row level security;
alter table progress      enable row level security;
alter table settings      enable row level security;

-- content is readable by anyone (even anonymous), writable only via service role
create policy "content readable" on domains      for select using (true);
create policy "content readable" on lessons       for select using (status = 'published');
create policy "content readable" on lesson_items  for select using (true);

-- a parent sees and edits only their own profile
create policy "own profile" on profiles
  for all using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());

-- helper: does the current user own this child?
create or replace function owns_child(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from children ch
    join profiles p on p.id = ch.profile_id
    where ch.id = c and p.auth_user_id = auth.uid()
  );
$$;

create policy "own children" on children
  for all
  using (profile_id in (select id from profiles where auth_user_id = auth.uid()))
  with check (profile_id in (select id from profiles where auth_user_id = auth.uid()));

create policy "own progress" on progress
  for all using (owns_child(child_id)) with check (owns_child(child_id));

create policy "own settings" on settings
  for all using (owns_child(child_id)) with check (owns_child(child_id));
