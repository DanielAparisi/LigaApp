/**
 * 🎯 EJERCICIO 1: CONFIGURACIÓN DE SUPABASE
 * 
 * OBJETIVO: Crear la conexión principal con la base de datos en la nube
 * 
 * QUÉ TIENES QUE IMPLEMENTAR:
 * 1. Importar createClient de '@supabase/supabase-js'
 * 2. Importar AsyncStorage para persistencia
 * 3. Configurar el cliente con tu URL y API Key de Supabase
 * 4. Habilitar persistencia de sesión para que el usuario no tenga que loguearse cada vez
 * 5. Exportar el cliente para usarlo en toda la app
 * 
 * PISTAS:
 * - Necesitas las variables: supabaseUrl y supabaseAnonKey
 * - Configurar auth.storage con AsyncStorage
 * - Habilitar autoRefreshToken y persistSession
 * - Deshabilitar detectSessionInUrl (no aplica en móvil)
 * 
 * RESULTADO ESPERADO: 
 * export const supabase = createClient(...)
 */

// AsyncStorage: almacenamiento clave-valor del móvil. Se mantiene al cerrar la app.
import AsyncStorage from '@react-native-async-storage/async-storage';
// createClient: crea la conexión con nuestro proyecto de Supabase.
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// URL y clave pública (anon) del proyecto, leídas del archivo .env.
// Expo solo expone a la app las variables que empiezan por EXPO_PUBLIC_.
// La clave anon viaja dentro de la app, así que NO es secreta: los datos se
// protegen con políticas RLS en Supabase. La clave service_role nunca va aquí.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

// Adaptador seguro para SSR en Expo Web (Node no tiene `window`)
const ssrSafeStorage = {
  getItem: (key: string) => {
    if (typeof window === 'undefined') return Promise.resolve(null);
    return AsyncStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof window === 'undefined') return Promise.resolve();
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (typeof window === 'undefined') return Promise.resolve();
    return AsyncStorage.removeItem(key);
  },
};

// Un único cliente, que se importa desde el resto de la app.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Dónde guardar la sesión (los tokens del usuario).
    storage: ssrSafeStorage,
    // Renueva el token de acceso antes de que caduque.
    autoRefreshToken: true,
    // Guarda la sesión para no tener que iniciarla cada vez que se abre la app.
    persistSession: true,
    // En web la sesión llega en la URL tras el OAuth; en móvil se gestiona con WebBrowser.
    detectSessionInUrl: typeof window !== 'undefined' && Platform.OS === 'web',
  },
});
