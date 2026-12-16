---
name: react
description: Buenas prácticas de React y TypeScript para LigaApp. Usar al crear o modificar componentes, hooks, contextos, estado o consultas con TanStack Query.
---

# React en LigaApp

## Componentes
- Componentes funcionales, uno principal por archivo. Props tipadas; sin `any`.
- Las pantallas de `src/app` componen; la lógica va en hooks y la UI repetida en `src/components`.
- Si una pantalla pasa de ~200 líneas, extrae componentes o hooks.

## Estado
- Datos del servidor: TanStack Query. No los copies a `useState`.
- Estado local: `useState`. Global: contexto solo para sesión y tema.
- Lo que se puede calcular en el render no se guarda en estado.

## Efectos
- `useEffect` solo para sincronizar con algo externo. Las acciones del usuario van en el handler.
- Dependencias completas y limpieza de suscripciones y timers.

## Datos
- Hooks en `src/api` (`useSedes`, `useSedeById`); las pantallas no llaman a Supabase directamente.
- Query keys jerárquicas: `['equipos', 'sede', sedeId]`. `enabled: !!id` si falta el parámetro.
- Tras una mutación, invalida las keys afectadas.
- Cada pantalla con datos cubre carga, error y lista vacía.

## Listas
- `FlatList` con `keyExtractor` estable (nunca el índice).
- `useMemo` y `useCallback` solo si hay un problema medido o una dependencia que lo exige.
