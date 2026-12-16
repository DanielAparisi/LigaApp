-- Políticas RLS e índices para las tablas existentes de la liga
-- (sedes, equipos, jugadores, partidos, goles, tarjetas):
-- lectura pública/autenticada y escritura restringida según rol en public.profiles.

begin;

-- Helper para consultar el rol del usuario autenticado desde profiles
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select lower(role)
  from public.profiles
  where id = (select auth.uid())
  limit 1;
$$;

-- Índices para claves foráneas frecuentes
create index if not exists idx_equipos_sede_id on public.equipos(sede_id);
create index if not exists idx_jugadores_equipo_id on public.jugadores(equipo_id);
create index if not exists idx_partidos_sede_id on public.partidos(sede_id);
create index if not exists idx_goles_partido_id on public.goles(partido_id);
create index if not exists idx_goles_jugador_id on public.goles(jugador_id);
create index if not exists idx_tarjetas_partido_id on public.tarjetas(partido_id);
create index if not exists idx_tarjetas_jugador_id on public.tarjetas(jugador_id);

-- Habilitar RLS en todas las tablas de la liga
alter table public.sedes enable row level security;
alter table public.equipos enable row level security;
alter table public.jugadores enable row level security;
alter table public.partidos enable row level security;
alter table public.goles enable row level security;
alter table public.tarjetas enable row level security;

-- Limpiar políticas previas en estas tablas para evitar políticas permisivas residuales
do $$
declare
  t text;
  p record;
begin
  foreach t in array array['sedes', 'equipos', 'jugadores', 'partidos', 'goles', 'tarjetas']
  loop
    for p in select policyname from pg_policies
             where schemaname = 'public' and tablename = t
    loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
end $$;

-- Lectura pública/autenticada para todas las tablas de la liga
create policy "sedes_select_all" on public.sedes for select to anon, authenticated using (true);
create policy "equipos_select_all" on public.equipos for select to anon, authenticated using (true);
create policy "jugadores_select_all" on public.jugadores for select to anon, authenticated using (true);
create policy "partidos_select_all" on public.partidos for select to anon, authenticated using (true);
create policy "goles_select_all" on public.goles for select to anon, authenticated using (true);
create policy "tarjetas_select_all" on public.tarjetas for select to anon, authenticated using (true);

-- Escritura en sedes y equipos: solo admin
create policy "sedes_insert_admin" on public.sedes for insert to authenticated with check (public.current_user_role() = 'admin');
create policy "sedes_update_admin" on public.sedes for update to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
create policy "sedes_delete_admin" on public.sedes for delete to authenticated using (public.current_user_role() = 'admin');

create policy "equipos_insert_admin" on public.equipos for insert to authenticated with check (public.current_user_role() = 'admin');
create policy "equipos_update_admin" on public.equipos for update to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
create policy "equipos_delete_admin" on public.equipos for delete to authenticated using (public.current_user_role() = 'admin');

-- Escritura en jugadores, partidos, goles y tarjetas: árbitro o admin
create policy "jugadores_insert_referee_admin" on public.jugadores for insert to authenticated with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "jugadores_update_referee_admin" on public.jugadores for update to authenticated using (public.current_user_role() in ('arbitro', 'admin')) with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "jugadores_delete_referee_admin" on public.jugadores for delete to authenticated using (public.current_user_role() in ('arbitro', 'admin'));

create policy "partidos_insert_referee_admin" on public.partidos for insert to authenticated with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "partidos_update_referee_admin" on public.partidos for update to authenticated using (public.current_user_role() in ('arbitro', 'admin')) with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "partidos_delete_referee_admin" on public.partidos for delete to authenticated using (public.current_user_role() in ('arbitro', 'admin'));

create policy "goles_insert_referee_admin" on public.goles for insert to authenticated with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "goles_update_referee_admin" on public.goles for update to authenticated using (public.current_user_role() in ('arbitro', 'admin')) with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "goles_delete_referee_admin" on public.goles for delete to authenticated using (public.current_user_role() in ('arbitro', 'admin'));

create policy "tarjetas_insert_referee_admin" on public.tarjetas for insert to authenticated with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "tarjetas_update_referee_admin" on public.tarjetas for update to authenticated using (public.current_user_role() in ('arbitro', 'admin')) with check (public.current_user_role() in ('arbitro', 'admin'));
create policy "tarjetas_delete_referee_admin" on public.tarjetas for delete to authenticated using (public.current_user_role() in ('arbitro', 'admin'));

commit;
