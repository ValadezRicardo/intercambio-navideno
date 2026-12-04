-- Intercambio navideño: esquema
create extension if not exists pgcrypto;

create table if not exists public.groups (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 1 and 100),
  event_date      date,
  max_price       numeric(10,2) not null default 500 check (max_price > 0),
  message         text check (char_length(message) <= 500),
  admin_token     text not null unique,
  drawn_at        timestamptz,   -- sorteo de amigo secreto
  turns_drawn_at  timestamptz,   -- sorteo del 24: orden para pasar al pino
  finished_at     timestamptz,   -- intercambio finalizado
  photo_path      text,          -- foto familiar (Storage: family-photos)
  created_at      timestamptz not null default now()
);

create table if not exists public.participants (
  id              uuid primary key default gen_random_uuid(),
  group_id        uuid not null references public.groups(id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60),
  token           text not null unique,
  assigned_to_id  uuid references public.participants(id) on delete set null,
  viewed_at       timestamptz,
  turn_order      int,
  created_at      timestamptz not null default now(),
  unique (group_id, name)
);
create index if not exists participants_group_idx on public.participants(group_id);

-- Hasta 3 opciones de regalo por persona (costo máximo = groups.max_price, validado en la API)
create table if not exists public.gift_options (
  id              uuid primary key default gen_random_uuid(),
  group_id        uuid not null references public.groups(id) on delete cascade,
  participant_id  uuid not null references public.participants(id) on delete cascade,
  position        smallint not null check (position between 1 and 3),
  title           text not null check (char_length(title) between 1 and 120),
  price           numeric(10,2) not null check (price > 0),
  url             text not null check (char_length(url) <= 1000 and url ~* '^https?://'),
  chosen          boolean not null default false,  -- marcada por quien le regala
  created_at      timestamptz not null default now()
);
create index if not exists gift_options_group_idx on public.gift_options(group_id);
create index if not exists gift_options_participant_idx on public.gift_options(participant_id);

-- Parejas que no pueden regalarse entre sí (se aplica en ambos sentidos)
create table if not exists public.exclusions (
  group_id  uuid not null references public.groups(id) on delete cascade,
  a_id      uuid not null references public.participants(id) on delete cascade,
  b_id      uuid not null references public.participants(id) on delete cascade,
  primary key (a_id, b_id),
  check (a_id <> b_id)
);

-- RLS activado SIN políticas: anon/authenticated no pueden leer ni escribir nada.
-- Solo las funciones /api (service role key) acceden a los datos.
alter table public.groups       enable row level security;
alter table public.participants enable row level security;
alter table public.gift_options enable row level security;
alter table public.exclusions   enable row level security;

-- Sorteo de amigo secreto, atómico. p_pairs: [{"giver":"uuid","receiver":"uuid"}, ...]
create or replace function public.apply_draw(p_group uuid, p_pairs jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  update groups set drawn_at = now() where id = p_group and drawn_at is null;
  if not found then raise exception 'ALREADY_DRAWN'; end if;

  update participants p
     set assigned_to_id = (x->>'receiver')::uuid
    from jsonb_array_elements(p_pairs) x
   where p.id = (x->>'giver')::uuid and p.group_id = p_group;
end;
$$;

-- Sorteo del pino (24 de diciembre), atómico. p_order: ids en el orden en que pasan.
create or replace function public.apply_turns(p_group uuid, p_order uuid[])
returns void language plpgsql security definer set search_path = public as $$
begin
  update groups set turns_drawn_at = now()
   where id = p_group and drawn_at is not null and turns_drawn_at is null;
  if not found then raise exception 'TURNS_NOT_ALLOWED'; end if;

  update participants p
     set turn_order = x.ord
    from unnest(p_order) with ordinality as x(pid, ord)
   where p.id = x.pid and p.group_id = p_group;
end;
$$;

revoke execute on function public.apply_draw(uuid, jsonb)  from public, anon, authenticated;
revoke execute on function public.apply_turns(uuid, uuid[]) from public, anon, authenticated;
grant  execute on function public.apply_draw(uuid, jsonb)  to service_role;
grant  execute on function public.apply_turns(uuid, uuid[]) to service_role;

-- Bucket privado para la foto familiar (se sirve con URLs firmadas desde la API)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('family-photos', 'family-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
