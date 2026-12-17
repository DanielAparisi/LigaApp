import {
  BarlowCondensed_800ExtraBold_Italic,
  BarlowCondensed_900Black_Italic,
  useFonts,
} from '@expo-google-fonts/barlow-condensed';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Colors } from '../constants/colors';
import AuthProvider, { useAuth } from '../providers/AuthProvider';
//import QueryProvider from '../providers/QueryProvider';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, role, loading, isDevBypass } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const isAuthenticated = Boolean(session || isDevBypass);
    const inAppGroup = segments[0] === '(app)';
    const inLoginOrRegister =
      segments[0] === '(auth)' && (segments[1] === 'login' || segments[1] === 'registro');

    if (!isAuthenticated && inAppGroup) {
      // Si el usuario cierra sesión y está dentro de la app, redirigir al login
      router.replace('/(auth)/login');
    } else if (isAuthenticated && !role && (inAppGroup || inLoginOrRegister)) {
      // Si está autenticado pero sin rol, redirigir a selección de rol
      router.replace('/(auth)/seleccion-rol');
    } else if (isAuthenticated && role && inLoginOrRegister) {
      // Si ya tiene sesión y rol, entrar directamente a la app
      router.replace('/(app)/sedes');
    }
  }, [session, role, loading, isDevBypass, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_800ExtraBold_Italic,
    BarlowCondensed_900Black_Italic,
  });

  // En web (salida estática) no se bloquea el render: la fuente se aplica al llegar.
  if (Platform.OS !== 'web' && !fontsLoaded && !fontError) return null;

  return (
   // <QueryProvider> Todo ---->QueryProvider
      <AuthProvider>
        <AuthGuard>
          <StatusBar style="light" backgroundColor={Colors.background.primary} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background.primary },
              animation: 'slide_from_right',
            }}
          >
            {/* Pantalla inicial/splash */}
            <Stack.Screen 
              name="index" 
              options={{ 
                headerShown: false,
                gestureEnabled: false 
              }} 
            />
            
            {/* Grupo de Autenticación */}
            <Stack.Screen 
              name="(auth)" 
              options={{ 
                headerShown: false,
                gestureEnabled: false
              }} 
            />
            
            {/* Grupo de App Principal */}
            <Stack.Screen 
              name="(app)" 
              options={{ 
                headerShown: false,
                gestureEnabled: true
              }} 
            />
          </Stack>
        </AuthGuard>
      </AuthProvider>
    //</QueryProvider>
  );
}
