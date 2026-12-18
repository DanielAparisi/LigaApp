# LigaApp (Liga A + 7)

Aplicación deportiva multiplataforma (**iOS**, **Android** y **Web**) para seguir ligas de Fútbol 7 por sedes: clasificación, equipos, plantillas, goleadores, porteros, calendario de partidos en vivo y actas arbitrales.

## Tecnologías principales

- **Expo SDK 58** + **Expo Router** (rutas tipadas)
- **React Native 0.88** + **React 19** + **TypeScript**
- **Supabase** (`@supabase/supabase-js`) para autenticación, OAuth con Google y base de datos
- **TanStack React Query** (`@tanstack/react-query`)
- **React Native Reanimated** + **Expo Haptics** para animaciones *Juice* y respuesta háptica
- **Expo Image** + **Expo Image Picker** + **AsyncStorage**

## Funcionalidades

- **Autenticación y roles:** inicio de sesión, registro, Google OAuth y flujo de selección de rol (`jugador`, `arbitro`, `espectador`, `admin`).
- **Sedes y divisiones:** navegación por sedes (*Guadalajara*, *El Casar*) y sus divisiones.
- **Clasificación y Logros:** tabla de posiciones, ranking de **Pichichis** (goleadores) y **Zamoras** (porteros).
- **Equipos y jugadores:** listado de equipos, plantillas filtrables por posición y ficha individual de cada jugador.
- **Foto de perfil con Drag & Drop / Galería:**
  - En **Web:** arrastrar y soltar una imagen sobre el avatar o seleccionarla mediante clic (con redimensionado automático).
  - En **móvil:** selección desde galería o cámara con `expo-image-picker`.
- **Partidos:** calendario filtrable por división, jornada y estado (`en_vivo`, `programado`, `finalizado`), detalle con cronología de eventos, alineaciones F7 y edición de acta para árbitros/administradores.
- **Personalización:** modo **Oscuro**, **Claro (Azul Marino)** o **Sistema**, además de color destacado configurable.

## Requisitos e instalación

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar las variables de entorno en `.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
   ```
   Consulta [SUPABASE_CONFIG.md](./SUPABASE_CONFIG.md) para más detalles sobre la configuración de Supabase.

## Scripts disponibles

```bash
npm start          # Inicia Expo Dev Server
npm run android    # Abre la app en Android
npm run ios        # Abre la app en iOS
npm run web        # Abre la app en el navegador
npm run lint       # Ejecuta ESLint
```

## Estructura de `src/`

```text
src/
├── api/          # Tipos de Supabase y hooks de datos de sedes/equipos
├── app/          # Pantallas y rutas de Expo Router ((auth) y (app))
├── components/   # Componentes reutilizables (BottomNav, Modals, Juice, PlayerAvatarDropzone, LigaLogo...)
├── constants/    # Colores, fuentes y datos de ligas/partidos
├── hooks/        # Hooks personalizados (usePlayerPhoto, useHaptic, useDebounce, useThemedStyles...)
├── lib/          # Cliente de Supabase
├── providers/    # AuthProvider, ThemeProvider y QueryProvider
└── utils/        # Utilidades (validación de contraseñas, errores de auth, gestión de fotos)
```
