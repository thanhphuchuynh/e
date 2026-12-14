create table if not exists collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_inbox boolean not null default false,
  created_at timestamptz not null default now());
create unique index if not exists one_inbox on collections (is_inbox) where is_inbox;
insert into collections (name, is_inbox) values ('Inbox', true) on conflict do nothing;

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references collections(id),
  kind text not null check (kind in ('word','phrase','text','note')),
  text text not null,
  key text,
  content jsonb,
  source_sentence text,
  my_note text not null default '',
  starred boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create unique index if not exists items_key on items (key) where key is not null;

create table if not exists reviews (
  item_id uuid primary key references items(id) on delete cascade,
  due_at timestamptz not null,
  interval_days real not null,
  ease real not null,
  reps int not null default 0,
  lapses int not null default 0);

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  level text not null default 'B1');
insert into settings (id) values (1) on conflict do nothing;
