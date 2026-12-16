---
name: mysql
description: Diseño de esquemas y consultas MySQL 8. Usar al trabajar con MySQL, crear tablas, índices, migraciones u optimizar SQL. No usar para Supabase, que es PostgreSQL.
---

# MySQL 8

LigaApp usa hoy Supabase (PostgreSQL). No apliques sintaxis MySQL allí. Con MySQL, la app
móvil necesita una API intermedia: nunca se conecta directa ni lleva credenciales.

## Esquema
- InnoDB y `utf8mb4`. Tablas y columnas en `snake_case`.
- Clave primaria en todas las tablas; claves foráneas con `ON DELETE` explícito.
- `NOT NULL` por defecto. `TIMESTAMP` o `DATETIME` en UTC.
- Normaliza; la clasificación se calcula desde los partidos (vista o consulta).

## Índices
- Según las consultas reales: columnas de `WHERE`, `JOIN` y `ORDER BY`.
- En índices compuestos, primero las de igualdad y después la de rango.
- Comprueba con `EXPLAIN`.

## Consultas
- Siempre parametrizadas; nunca concatenes entrada del usuario.
- Columnas explícitas, sin `SELECT *`. Pagina las listas.
- Transacciones para cambios en varias tablas. Evita consultas N+1.

## Migraciones
- Versionadas y reversibles. Copia de seguridad antes de borrar o alterar datos.
- Usuario de aplicación con los mínimos permisos.
