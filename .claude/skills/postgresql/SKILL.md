---
name: postgresql
description: PostgreSQL y Supabase para LigaApp. Usar al crear o cambiar tablas, políticas RLS, índices, migraciones, consultas SQL o tipos de la base de datos.
---

# PostgreSQL en Supabase

## Esquema
- Tablas y columnas en `snake_case`. Clave primaria en todas; claves foráneas con `on delete` explícito.
- `timestamptz`, `text` y `not null` por defecto. `check` o `enum` para valores cerrados como el rol.
- `profiles.id` referencia `auth.users(id)`.
- La clasificación se calcula desde los partidos (vista con `security_invoker = true`).

## Seguridad (RLS)
- Activa RLS en todas las tablas expuestas y define políticas por operación.
- Usa `(select auth.uid())`. En `update`, pon `using` y `with check`.
- El cliente solo usa la anon key; la `service_role` nunca va en la app.
- Los permisos por rol se aplican en la base de datos, no solo en la interfaz. Un usuario no
  debe poder asignarse a sí mismo un rol con privilegios como árbitro.

## Rendimiento
- Indexa las claves foráneas (Postgres no lo hace solo) y las columnas usadas en filtros y políticas.
- Comprueba con `explain (analyze, buffers)`; `analyze` ejecuta la consulta, cuidado con las escrituras.
- Columnas explícitas y paginación. Funciones `rpc` para operaciones que deban ser atómicas.

## Migraciones y tipos
- Cambios versionados en `supabase/migrations`, no solo a mano en el dashboard.
- Pide confirmación antes de borrar o alterar datos.
- Regenera tipos tras cada cambio:
  `npx supabase gen types typescript --project-id <id> > src/api/database.types.ts`
