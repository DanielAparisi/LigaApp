---
name: diseno-ui
description: Diseño de interfaz móvil para LigaApp. Usar al crear o rediseñar pantallas, componentes, estilos, colores o estados visuales.
---

# Diseño UI de LigaApp

## Base
- Colores en `src/constants/colors.ts`. Está sin implementar: al crearlo, parte de los colores
  ya usados en las pantallas y no escribas hex sueltos en código nuevo.
- Roles: árbitro (negro/gris), jugador (verde), espectador (gris).
- Espaciado en múltiplos de 4 u 8. Pocos tamaños de texto y radios, repetidos con coherencia.
- Estilos con `StyleSheet.create`; iconos de `@expo/vector-icons`.

## Uso
- Áreas táctiles de 44x44 como mínimo; respuesta visible al pulsar.
- Contraste 4.5:1 en texto. El color no es la única señal.
- `accessibilityLabel` en botones de solo icono.
- Respeta safe areas y teclado (`KeyboardAvoidingView`).

## Estados
Cada pantalla: carga, vacío, error con reintento y contenido. Botones deshabilitados mientras envían.
Errores de formulario junto al campo, en español y diciendo cómo resolverlos.
