-- Temporadas, divisiones e inscripción de equipos.
-- Un equipo puede cambiar de división de una temporada a otra, así que la
-- división no va en equipos sino en la inscripción de cada temporada.

begin;

create table public.temporadas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  activa boolean not null default false,
  created_at timestamptz not null default now()
);

-- Solo puede haber una temporada activa.
create unique index temporadas_una_activa on public.temporadas (activa) where activa;

create table public.divisiones (
  id uuid primary key default gen_random_uuid(),
  temporada_id uuid not null references public.temporadas(id) on delete restrict,
  sede_id uuid not null references public.sedes(id) on delete restrict,
  nombre text not null,
  nivel smallint not null check (nivel > 0),
  created_at timestamptz not null default now(),
  unique (temporada_id, sede_id, nivel),
  -- Necesaria para la clave foránea compuesta de inscripciones.
  unique (id, temporada_id)
);

-- La clave primaria impide que un equipo juegue en dos divisiones la misma temporada.
create table public.inscripciones (
  temporada_id uuid not null,
  equipo_id uuid not null references public.equipos(id) on delete cascade,
  division_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (temporada_id, equipo_id),
  foreign key (division_id, temporada_id)
    references public.divisiones(id, temporada_id) on delete restrict
);

-- Nullable: los partidos ya existentes no tienen división.
alter table public.partidos
  add column division_id uuid references public.divisiones(id) on delete restrict;

create index idx_divisiones_sede_id on public.divisiones(sede_id);
create index idx_inscripciones_equipo_id on public.inscripciones(equipo_id);
create index idx_inscripciones_division_id on public.inscripciones(division_id);
create index idx_partidos_division_id on public.partidos(division_id);

-- RLS: lectura para todos, escritura solo admin.
do $$
declare t text;
begin
  foreach t in array array['temporadas', 'divisiones', 'inscripciones']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select_all', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.current_user_role() = ''admin'')', t || '_insert_admin', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.current_user_role() = ''admin'') with check (public.current_user_role() = ''admin'')', t || '_update_admin', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.current_user_role() = ''admin'')', t || '_delete_admin', t);
  end loop;
end $$;

-- Datos iniciales. Las sedes solo se crean si no existe ya una con ese nombre.
insert into public.sedes (nombre)
select n from (values ('El Casar'), ('Guadalajara')) as v(n)
where not exists (select 1 from public.sedes s where s.nombre ilike '%' || v.n || '%');

insert into public.temporadas (nombre, activa) values ('2026-2027', true);

insert into public.divisiones (temporada_id, sede_id, nombre, nivel)
select t.id, s.id, v.nivel || 'ª División', v.nivel
from (values
  ('El Casar', 1), ('El Casar', 2),
  ('Guadalajara', 1), ('Guadalajara', 2), ('Guadalajara', 3), ('Guadalajara', 4)
) as v(sede, nivel)
join public.temporadas t on t.nombre = '2026-2027'
cross join lateral (
  select id from public.sedes where nombre ilike '%' || v.sede || '%' order by created_at limit 1
) s;

commit;
