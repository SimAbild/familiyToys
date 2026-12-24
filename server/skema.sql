-- Kun modtageren (service-rollen) må røre tabellerne. RLS er slået til uden regler, så alle andre afvises.
create table public.familiekode (
  hash text primary key,
  oprettet timestamptz not null default now()
);

create table public.bestilling (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('figur', 'film')),
  navn text not null check (char_length(navn) between 1 and 60),
  ide text check (char_length(ide) <= 400),
  figurer text[] not null default '{}',
  status text not null default 'venter' check (status in ('venter', 'i_gang', 'faerdig', 'fejlet')),
  procent int not null default 0 check (procent between 0 and 100),
  trin text not null default 'Claude vågner' check (char_length(trin) <= 80),
  arbejdskode_hash text not null,
  oprettet timestamptz not null default now(),
  opdateret timestamptz not null default now()
);
create index bestilling_type_oprettet on public.bestilling (type, oprettet);

create table public.figur (
  bestilling_id uuid primary key references public.bestilling (id) on delete cascade,
  navn text not null unique,
  om text not null,
  kraft text check (kraft in ('lava', 'is', 'lyn', 'spoegelse', 'magi')),
  kilder jsonb not null,
  oprettet timestamptz not null default now()
);

create table public.film (
  bestilling_id uuid primary key references public.bestilling (id) on delete cascade,
  manuskript jsonb not null,
  oprettet timestamptz not null default now()
);

alter table public.familiekode enable row level security;
alter table public.bestilling enable row level security;
alter table public.figur enable row level security;
alter table public.film enable row level security;
revoke all on public.familiekode, public.bestilling, public.figur, public.film from anon, authenticated;
grant all on public.familiekode, public.bestilling, public.figur, public.film to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('legetoej', 'legetoej', false, 3000000, array['image/jpeg']);
