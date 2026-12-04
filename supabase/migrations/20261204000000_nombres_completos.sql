-- Integrantes con nombre + apellidos + apodo opcional.
-- "name" pasa a ser una columna generada: "Nombre Apellidos (Apodo)".
alter table public.participants
  add column first_name text,
  add column last_name  text not null default '',
  add column nickname   text;

-- Conserva los integrantes existentes: su nombre actual pasa a "first_name"
update public.participants set first_name = name where first_name is null;

alter table public.participants
  alter column first_name set not null,
  add constraint participants_first_name_len check (char_length(first_name) between 1 and 40),
  add constraint participants_last_name_len  check (char_length(last_name) <= 60),
  add constraint participants_nickname_len   check (nickname is null or char_length(nickname) between 1 and 30);

alter table public.participants drop column name;  -- también elimina el unique (group_id, name)

alter table public.participants
  add column name text generated always as (
    btrim(first_name || ' ' || last_name)
    || case when nickname is null then '' else ' (' || nickname || ')' end
  ) stored;

-- No se repite el nombre completo (con apodo) dentro de un mismo intercambio, sin importar mayúsculas
create unique index participants_group_name_uniq on public.participants (group_id, lower(name));
