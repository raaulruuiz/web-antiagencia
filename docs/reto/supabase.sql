-- Tablas del reto de 30 días (/reto). Aplicado el 20-12-2026 como migración reto_30_dias.
-- Cualquiera con el enlace puede apuntarse y revisar, pero nadie puede editar ni borrar a un participante.

create table if not exists public.reto_participantes (
  id uuid primary key default gen_random_uuid(),
  reto text not null,
  nombre text not null check (char_length(nombre) between 1 and 40),
  redes jsonb not null check (jsonb_typeof(redes) = 'array' and jsonb_array_length(redes) between 1 and 10),
  dias smallint[] not null check (cardinality(dias) between 1 and 7),
  creado timestamptz not null default now()
);
create unique index if not exists reto_participantes_nombre on public.reto_participantes (reto, lower(nombre));

create table if not exists public.reto_revisiones (
  participante_id uuid not null references public.reto_participantes(id),
  fecha date not null,
  resultado text not null check (resultado in ('ok', 'no')),
  actualizado timestamptz not null default now(),
  primary key (participante_id, fecha)
);

alter table public.reto_participantes enable row level security;
alter table public.reto_revisiones enable row level security;

-- Participantes: leer y apuntarse. Sin update ni delete: la configuración queda bloqueada.
create policy reto_participantes_leer on public.reto_participantes for select to anon, authenticated using (true);
create policy reto_participantes_apuntarse on public.reto_participantes for insert to anon, authenticated with check (true);

-- Revisiones: solo de días ya pasados (hora de Madrid), y se pueden corregir.
create policy reto_revisiones_leer on public.reto_revisiones for select to anon, authenticated using (true);
create policy reto_revisiones_crear on public.reto_revisiones for insert to anon, authenticated
  with check (fecha < (now() at time zone 'Europe/Madrid')::date);
create policy reto_revisiones_corregir on public.reto_revisiones for update to anon, authenticated
  using (true) with check (fecha < (now() at time zone 'Europe/Madrid')::date);

revoke all on public.reto_participantes from anon, authenticated;
revoke all on public.reto_revisiones from anon, authenticated;
grant select, insert on public.reto_participantes to anon, authenticated;
grant select, insert, update on public.reto_revisiones to anon, authenticated;

notify pgrst, 'reload schema';

-- Comodín gastado a mano en un fallo ya pagado (migración reto_comodines). Uno por persona y no se puede deshacer.
create table if not exists public.reto_comodines (
  participante_id uuid primary key references public.reto_participantes(id),
  fecha date not null,
  creado timestamptz not null default now()
);
alter table public.reto_comodines enable row level security;
create policy reto_comodines_leer on public.reto_comodines for select to anon, authenticated using (true);
create policy reto_comodines_usar on public.reto_comodines for insert to anon, authenticated with check (true);
revoke all on public.reto_comodines from anon, authenticated;
grant select, insert on public.reto_comodines to anon, authenticated;
notify pgrst, 'reload schema';

-- Revisión automática (migración reto_revision_automatica): marca si la hizo el cron y qué encontró.
alter table public.reto_revisiones add column if not exists auto boolean not null default false;
alter table public.reto_revisiones add column if not exists detalle text check (char_length(detalle) <= 500);
notify pgrst, 'reload schema';
