-- profiles: cada usuario solo puede ver, crear y actualizar su propio perfil.
begin;

alter table public.profiles enable row level security;

-- Las políticas se suman entre sí: hay que borrar todas las anteriores,
-- porque una sola permisiva deja la tabla abierta.
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'profiles'
  loop
    execute format('drop policy %I on public.profiles', p.policyname);
  end loop;
end $$;

revoke all on public.profiles from anon;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

commit;
