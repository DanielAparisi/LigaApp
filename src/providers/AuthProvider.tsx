/**
 * 🎯 PROVEEDOR DE AUTENTICACIÓN
 * 
 * OBJETIVO: Crear el sistema de autenticación y manejo de roles
 * 
 * QUÉ TIENES QUE IMPLEMENTAR:
 * 
 * 1. CREAR EL CONTEXTO:
 *    - AuthContext con createContext
 *    - Interface AuthContextType con:
 *      * user: User | null (usuario de Supabase)
 *      * profile: Profile | null (perfil con rol desde BD)
 *      * loading: boolean
 *      * signIn: (email, password) => Promise<void>
 *      * signUp: (email, password) => Promise<void>
 *      * signOut: () => Promise<void>
 *      * hasPermission: (action: string) => boolean
 * 
 * 2. CREAR EL PROVIDER COMPONENT:
 *    - AuthProvider que envuelve children
 *    - useState para user, profile, loading
 *    - useEffect para escuchar cambios de auth con supabase.auth.onAuthStateChange
 *    - Cuando cambie user, consultar tabla profiles para obtener rol
 * 
 * 3. IMPLEMENTAR FUNCIONES:
 *    - signIn: usar supabase.auth.signInWithPassword
 *    - signUp: usar supabase.auth.signUp
 *    - signOut: usar supabase.auth.signOut
 *    - hasPermission: lógica según rol (Arbitro puede editar, Jugador solo ver sus datos, etc.)
 * 
 * 4. CREAR HOOK PERSONALIZADO:
 *    - useAuth() que use useContext(AuthContext)
 *    - Verificar que se use dentro del provider
 * 
 * PERMISOS POR ROL:
 * - Arbitro: edit_match, add_goals, add_cards, edit_result
 * - Jugador: view_own_stats, view_team_info
 * - Espectador: view_public_info
 * 
 * RESULTADO ESPERADO:
 * - AuthProvider component
 * - useAuth hook
 * - Sistema de permisos funcionando
 */
import { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

type AuthContextType = {
  session: Session | null;
  loading: boolean;
  role: string | null;
  fullName: string | null;
  isAdmin: boolean;
  isDevBypass: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any; cancelled?: boolean }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any; user?: any; session?: Session | null }>;
  signOut: () => Promise<void>;
  skipLoginAsAdmin: () => void;
  updateRole: (newRole: 'jugador' | 'arbitro' | 'espectador') => Promise<{ error: any }>;
  hasPermission: (action: string) => boolean;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  loading: true,
  role: null,
  fullName: null,
  isAdmin: false,
  isDevBypass: false,
  signIn: async () => ({ error: null }),
  signInWithGoogle: async () => ({ error: null }),
  signUp: async () => ({ error: null, user: null, session: null }),
  signOut: async () => {},
  skipLoginAsAdmin: () => {},
  updateRole: async () => ({ error: null }),
  hasPermission: () => false,
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [isDevBypass, setIsDevBypass] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Obtener sesión inicial
    const fetchSession = async () => {
      try {
        console.log(' Obteniendo sesión inicial...');
        const { data: { session } } = await supabase.auth.getSession();
        console.log(' Sesión inicial:', session ? 'Con sesión' : 'No hay sesión');
        setSession(session);
        if (session) {
          const metaName =
            session.user.user_metadata?.full_name ?? session.user.user_metadata?.name ?? null;
          await fetchProfile(session.user.id, metaName);
        }
      } catch (e) {
        console.error('Error fetching initial session:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();

    // 2. Escuchar cambios (login, logout) [9]
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔔 Auth state changed:', event, session ? 'Con sesión' : 'No session');
      if (session) {
        setLoading(true);
        setSession(session);
        const metaName =
          session.user.user_metadata?.full_name ?? session.user.user_metadata?.name ?? null;
        await fetchProfile(session.user.id, metaName);
      } else {
        setSession(null);
        setRole(null);
        setFullName(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Buscar el rol y nombre en la tabla 'profiles'
  const fetchProfile = async (userId: string, fallbackName?: string | null) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', userId)
        .single();
      
      if (error) {
        // Si no existe el perfil, crearlo de forma idempotente (evita errores en llamadas concurrentes)
        if (error.code === 'PGRST116') {
          console.log('Perfil no encontrado, creando...');
          const { error: upsertError } = await supabase
            .from('profiles')
            .upsert(
              { id: userId, role: null, full_name: fallbackName ?? null },
              { onConflict: 'id', ignoreDuplicates: true }
            );
          if (upsertError) {
            console.error('Error creating profile:', upsertError);
          }
          setRole(null);
          setFullName(fallbackName ?? null);
        } else {
          console.error('Error fetching profile:', error);
        }
      } else if (data) {
        setRole(data.role);
        setFullName(data.full_name ?? fallbackName ?? null);
      }
    } catch (e) {
      console.error('Error in fetchProfile:', e);
    }
  };

  // Función para iniciar sesión
  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return { error };
    } catch (error) {
      return { error };
    }
  };

  // Función para iniciar sesión con Google OAuth (Web y Nativo)
  const signInWithGoogle = async (): Promise<{ error: any; cancelled?: boolean }> => {
    try {
      if (Platform.OS === 'web') {
        const redirectTo = Linking.createURL('/');
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        });
        return { error };
      }

      const redirectTo = Linking.createURL('auth/callback');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) return { error };
      if (!data?.url) return { error: new Error('No se pudo obtener la URL de autenticación') };

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success' || !result.url) {
        return { error: null, cancelled: true };
      }

      const parsedUrl = new URL(result.url);
      const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
      const errorDescription =
        parsedUrl.searchParams.get('error_description') || hashParams.get('error_description');
      if (errorDescription) {
        return { error: new Error(errorDescription) };
      }

      const code = parsedUrl.searchParams.get('code');
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        return { error: exchangeError };
      }

      const access_token = hashParams.get('access_token');
      const refresh_token = hashParams.get('refresh_token');
      if (access_token && refresh_token) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        return { error: sessionError };
      }

      return { error: new Error('No se recibió la sesión de Google') };
    } catch (error) {
      return { error };
    }
  };

  // Función para registrarse
  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const trimmedName = name?.trim() || undefined;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: undefined, // Deshabilitar confirmación de email
          data: trimmedName ? { full_name: trimmedName } : undefined,
        }
      });

      // Si Supabase nos devuelve una sesión inmediatamente (email confirm desactivado), la guardamos
      if (data.session) {
        setSession(data.session);
        await fetchProfile(data.session.user.id, trimmedName ?? null);
      }

      return { error, user: data.user, session: data.session };
    } catch (error) {
      return { error, user: null, session: null };
    }
  };

  // Actualizar rol en Supabase y sincronizar estado local
  const updateRole = async (newRole: 'jugador' | 'arbitro' | 'espectador') => {
    if (!session?.user?.id) {
      return { error: new Error('No hay sesión activa') };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({ id: session.user.id, role: newRole }, { onConflict: 'id' });

      if (!error) {
        setRole(newRole);
      }
      return { error };
    } catch (error) {
      return { error };
    }
  };

  // Acceso rápido de desarrollo para saltar el login en pruebas
  const skipLoginAsAdmin = () => {
    if (!__DEV__) return;
    setIsDevBypass(true);
    setRole('admin');
    setFullName('Admin Demo');
  };

  // Función para cerrar sesión
  const signOut = async () => {
    try {
      setIsDevBypass(false);
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
        return;
      }
      setSession(null);
      setRole(null);
      setFullName(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Sistema de permisos basado en roles
  const hasPermission = (action: string): boolean => {
    if (!role) return false;

    const normalizedRole = role.toLowerCase();
    const permissions: Record<string, string[]> = {
      arbitro: ['edit_match', 'add_goals', 'add_cards', 'edit_result', 'view_all', 'view_public_info'],
      jugador: ['view_own_stats', 'view_team_info', 'view_public_info', 'choose_team'],
      espectador: ['view_public_info'],
      admin: ['edit_match', 'add_goals', 'add_cards', 'edit_result', 'view_all', 'view_public_info', 'admin_actions']
    };

    return permissions[normalizedRole]?.includes(action) || false;
  };

  const normalizedRole = role?.toLowerCase() ?? null;

  return (
    <AuthContext.Provider value={{
      session,
      loading,
      role,
      fullName,
      isAdmin: normalizedRole === 'admin' || normalizedRole === 'arbitro',
      isDevBypass,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      skipLoginAsAdmin,
      updateRole,
      hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
}