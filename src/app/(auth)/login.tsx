import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiagonalBlock } from '../../components/DiagonalBlock';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/AuthProvider';
import { getAuthErrorMessage } from '../../utils/authErrors';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { signIn } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isSubmitDisabled = isLoading || !email.trim() || !password.trim();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('🔐 Intentando login');
      const { error } = await signIn(email.trim(), password);
      
      if (error) {
        console.log(' Error de login:', error.message);
        console.log(' Error completo:', error);
        
        const errorMessage = getAuthErrorMessage(error);
        
        Alert.alert('Error de Autenticación', errorMessage);
      } else {
        console.log('✅ Login exitoso');
        
        // Verificar si el usuario ya tiene un rol asignado para redirigir correctamente
        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', user.id)
              .single();

            if (!profileError && profile?.role) {
              // Si ya tiene rol, ir a la app principal
              router.replace('/(app)/sedes');
            } else {
              // Si no tiene rol (registro incompleto), ir a selección de rol
              router.replace('/(auth)/seleccion-rol');
            }
          }
        } catch (e) {
          console.error('Error verificando rol:', e);
          router.replace('/(auth)/seleccion-rol');
        }
      }
    } catch (error) {
      console.log(' Error inesperado:', error);
      Alert.alert('Error', 'Ocurrió un error inesperado. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      Alert.alert('Recuperar contraseña', 'Ingresa tu correo electrónico primero para enviarte el enlace de recuperación.');
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
    if (error) {
      Alert.alert('Error', getAuthErrorMessage(error));
    } else {
      Alert.alert('Correo enviado', 'Revisa tu bandeja de entrada para restablecer tu contraseña.');
    }
  };

  const handleSocialLogin = (provider: string) => {
    Alert.alert('Próximamente', `El inicio de sesión con ${provider} estará disponible pronto.`);
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primary} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
            <DiagonalBlock height={insets.top + 360} />
            <Image
              source={require('../../../assets/images/logoA+7Naranja.jpg')}
              style={[styles.logo, { top: insets.top + 24 }]}
              accessibilityLabel="Logo Liga A+7"
            />
            <Text style={styles.title}>{'Juega\ntu liga'}</Text>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Liga A+7 · Fútbol 7 de barrio</Text>
            </View>
          </View>

          <View style={styles.form}>
            <View>
              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={styles.input}
                placeholder="tu@correo.com"
                placeholderTextColor={Colors.text.disabled}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Correo electrónico"
              />
            </View>

            <View>
              <Text style={styles.label}>Contraseña</Text>
              <View>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Tu contraseña"
                  placeholderTextColor={Colors.text.disabled}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  accessibilityLabel="Contraseña"
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={22}
                    color={Colors.text.secondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.forgot} onPress={handleForgotPassword}>
              <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submit, isSubmitDisabled && styles.submitDisabled]}
              onPress={handleLogin}
              disabled={isSubmitDisabled}
            >
              <Text style={styles.submitText}>
                {isLoading ? 'Iniciando sesión...' : 'Entrar al campo'}
              </Text>
              <Ionicons name="arrow-forward" size={28} color={Colors.text.onPrimary} />
            </TouchableOpacity>

            <View style={styles.socialRow}>
              {['Google', 'Apple'].map((provider) => (
                <TouchableOpacity
                  key={provider}
                  style={styles.socialButton}
                  onPress={() => handleSocialLogin(provider)}
                >
                  <Text style={styles.socialText}>{provider}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.footerText}>¿No tienes cuenta?</Text>
            <Link href="/(auth)/registro" asChild>
              <TouchableOpacity style={styles.footerButton}>
                <Text style={styles.link}>Fíchate aquí</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.primary },
  scrollContainer: { flexGrow: 1 },
  header: { minHeight: 360, paddingHorizontal: 24, justifyContent: 'flex-end', paddingBottom: 16 },
  logo: {
    position: 'absolute',
    right: 24,
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 5,
    borderColor: Colors.background.primary,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 84,
    lineHeight: 82,
    textTransform: 'uppercase',
    color: Colors.text.onPrimary,
  },
  tag: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
    backgroundColor: Colors.background.primary,
    transform: [{ skewX: '-10deg' }],
  },
  tagText: { fontFamily: Fonts.heading, fontSize: 17, textTransform: 'uppercase', color: Colors.text.primary },
  form: { paddingHorizontal: 24, gap: 12 },
  label: {
    marginBottom: 6,
    fontFamily: Fonts.heading,
    fontSize: 17,
    textTransform: 'uppercase',
    color: Colors.text.primary,
  },
  input: {
    height: 52,
    paddingHorizontal: 16,
    backgroundColor: Colors.background.secondary,
    borderLeftWidth: 6,
    borderLeftColor: Colors.primary,
    color: Colors.text.primary,
    fontSize: 16,
  },
  passwordInput: { paddingRight: 52 },
  eyeButton: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgot: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  link: { color: Colors.primary, fontSize: 15, fontWeight: '700' },
  submit: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    backgroundColor: Colors.primary,
    borderRightWidth: 6,
    borderBottomWidth: 6,
    borderColor: Colors.secondary,
  },
  submitDisabled: { opacity: 0.5 },
  submitText: {
    fontFamily: Fonts.display,
    fontSize: 28,
    textTransform: 'uppercase',
    color: Colors.text.onPrimary,
  },
  socialRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  socialButton: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  socialText: { fontFamily: Fonts.heading, fontSize: 20, textTransform: 'uppercase', color: Colors.text.primary },
  footer: {
    marginTop: 'auto',
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  footerText: { color: Colors.text.secondary, fontSize: 15 },
  footerButton: { minHeight: 44, justifyContent: 'center' },
});
