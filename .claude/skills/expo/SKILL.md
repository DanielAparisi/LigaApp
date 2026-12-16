---
name: expo
description: Convenciones de Expo y Expo Router para LigaApp. Usar al añadir pantallas, rutas o navegación, instalar paquetes, configurar app.json o depurar el arranque.
---

# Expo en LigaApp

Expo SDK 54, Expo Router 6, React Native 0.81. Comprueba las versiones en `package.json`.

## Rutas
- Archivos en `src/app`. Grupos `(auth)` y `(app)`; parámetros `[id]`.
- Cada archivo de ruta exporta un componente por defecto.
- Parámetros con `useLocalSearchParams`; navegación con `router` o `Link`.

## Paquetes
- Instala con `npx expo install <paquete>` para respetar el SDK.
- Verifica con `npx expo-doctor`. No uses `npm audit fix --force`.

## Entorno
- Variables del cliente con prefijo `EXPO_PUBLIC_`; se incluyen en el bundle, así que nunca pongas secretos.
- Tras cambiar `.env`, reinicia con `npx expo start --clear`.

## Plataformas
- Web está en `output: "static"` (renderiza en servidor): no accedas a `window` ni a `AsyncStorage` sin comprobar que existe.
- Usa `Platform.OS` para diferencias puntuales.

## Antes de terminar
`npx tsc --noEmit` y `npx expo lint`.
