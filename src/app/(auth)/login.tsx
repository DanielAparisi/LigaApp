import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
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
import { FormMessage, FormMessageContent } from '../../components/FormMessage';
import { AppColors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/AuthProvider';
import { useTheme } from '../../providers/ThemeProvider';
import { getAuthErrorMessage } from '../../utils/authErrors';
import { getPasswordValidationError } from '../../utils/passwordValidation';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBERED_EMAIL_KEY = 'ligaapp:remembered_email';

/** Devuelve el primer problema de los datos escritos, o null si se pueden enviar. */
function getValidationError(email: string, password: string): string | null {
  if (!email && !password) return 'Escribe tu correo y tu contraseña.';
  if (!email) return 'Escribe tu correo electrónico.';
  if (!EMAIL_PATTERN.test(email)) return 'El correo no es válido. Usa el formato nombre@dominio.com.';
  return getPasswordValidationError(password, email);
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<FormMessageContent | null>(null);
  
  const { signIn, signInWithGoogle, skipLoginAsAdmin } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    AsyncStorage.getItem(REMEMBERED_EMAIL_KEY)
      .then((savedEmail) => {
        if (savedEmail) setEmail(savedEmail);
      })
      .catch(() => {});
  }, []);

  const showError = (text: string) => setMessage({ type: 'error', text });

  // Al corregir los datos, el aviso anterior deja de ser válido.
  const handleEmailChange = (value: string) => {
    setEmail(value);
    setMessage(null);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setMessage(null);
  };

  const handleLogin = async () => {
    if (isLoading) return;

    const validationError = getValidationError(email.trim(), password);
    if (validationError) {
      showError(validationError);
      return;
    }

    setMessage(null);
    setIsLoading(true);
    
    try {
      const trimmedEmail = email.trim();
      const { error } = await signIn(trimmedEmail, password);

      if (error) {
        showError(getAuthErrorMessage(error));
      } else if (typeof window !== 'undefined') {
        if (rememberEmail) {
          await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail).catch(() => {});
        } else {
          await AsyncStorage.removeItem(REMEMBERED_EMAIL_KEY).catch(() => {});
        }
      }
      // Si el login es correcto, AuthProvider + AuthGuard redirigen según si tiene rol o no.
    } catch (error) {
      console.error('Error inesperado al iniciar sesión:', error);
      showError(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      showError('Escribe un correo válido para enviarte el enlace de recuperación.');
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
      if (error) {
        showError(getAuthErrorMessage(error));
        return;
      }
      setMessage({ type: 'success', text: 'Si hay una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.' });
    } catch (error) {
      showError(getAuthErrorMessage(error));
    }
  };

  const handleSocialLogin = async (provider: string) => {
    if (provider !== 'Google') {
      setMessage({ type: 'info', text: `El inicio de sesión con ${provider} estará disponible pronto.` });
      return;
    }

    if (isLoading) return;
    setMessage(null);
    setIsLoading(true);

    try {
      const { error, cancelled } = await signInWithGoogle();
      if (error) {
        showError(getAuthErrorMessage(error));
      } else if (cancelled) {
        setMessage({ type: 'info', text: 'Inicio de sesión con Google cancelado.' });
      }
    } catch (error) {
      showError(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} backgroundColor={colors.primary} />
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
                placeholderTextColor={colors.text.disabled}
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                importantForAutofill="yes"
                accessibilityLabel="Correo electrónico"
              />
            </View>

            <View>
              <Text style={styles.label}>Contraseña</Text>
              <View>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Tu contraseña"
                  placeholderTextColor={colors.text.disabled}
                  value={password}
                  onChangeText={handlePasswordChange}
                  onSubmitEditing={handleLogin}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  textContentType="password"
                  importantForAutofill="yes"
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
                    color={colors.text.secondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberRow}
                onPress={() => setRememberEmail((prev) => !prev)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberEmail }}
              >
                <Ionicons
                  name={rememberEmail ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={rememberEmail ? colors.primary : colors.text.secondary}
                />
                <Text style={styles.rememberText}>Recordar correo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.forgot} onPress={handleForgotPassword}>
                <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>
            </View>

            {message && <FormMessage {...message} />}

            <TouchableOpacity
              style={[styles.submit, isLoading && styles.submitDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.submitText}>
                {isLoading ? 'Iniciando sesión...' : 'Entrar al campo'}
              </Text>
              <Ionicons name="arrow-forward" size={28} color={colors.text.onPrimary} />
            </TouchableOpacity>

            <View style={styles.socialRow}>
              {['Google', 'Apple'].map((provider) => (
                <TouchableOpacity
                  key={provider}
                  style={[styles.socialButton, isLoading && styles.submitDisabled]}
                  onPress={() => handleSocialLogin(provider)}
                  disabled={isLoading}
                >
                  <Text style={styles.socialText}>{provider}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {__DEV__ && (
              <TouchableOpacity
                style={styles.admButton}
                onPress={skipLoginAsAdmin}
                accessibilityLabel="admButton"
              >
                <Ionicons name="flash-outline" size={18} color={colors.primary} />
                <Text style={styles.admButtonText}>admButton</Text>
              </TouchableOpacity>
            )}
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

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContainer: { flexGrow: 1 },
    header: { minHeight: 360, paddingHorizontal: 24, justifyContent: 'flex-end', paddingBottom: 16 },
    logo: {
      position: 'absolute',
      right: 24,
      width: 96,
      height: 96,
      borderRadius: 48,
      borderWidth: 5,
      borderColor: colors.background.primary,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 84,
      lineHeight: 82,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
    },
    tag: {
      alignSelf: 'flex-start',
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 4,
      backgroundColor: colors.background.primary,
      transform: [{ skewX: '-10deg' }],
    },
    tagText: { fontFamily: Fonts.heading, fontSize: 17, textTransform: 'uppercase', color: colors.text.primary },
    form: { paddingHorizontal: 24, gap: 12 },
    label: {
      marginBottom: 6,
      fontFamily: Fonts.heading,
      fontSize: 17,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    input: {
      height: 52,
      paddingHorizontal: 16,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 6,
      borderLeftColor: colors.primary,
      color: colors.text.primary,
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
    optionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    rememberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 44,
    },
    rememberText: { color: colors.text.secondary, fontSize: 14 },
    forgot: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
    link: { color: colors.primary, fontSize: 15, fontWeight: '700' },
    submit: {
      height: 62,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 22,
      backgroundColor: colors.primary,
      borderRightWidth: 6,
      borderBottomWidth: 6,
      borderColor: colors.secondary,
    },
    submitDisabled: { opacity: 0.5 },
    submitText: {
      fontFamily: Fonts.display,
      fontSize: 28,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
    },
    socialRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
    socialButton: {
      flex: 1,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.border,
    },
    socialText: { fontFamily: Fonts.heading, fontSize: 20, textTransform: 'uppercase', color: colors.text.primary },
    admButton: {
      height: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.primary,
      backgroundColor: colors.background.secondary,
    },
    admButtonText: {
      fontFamily: Fonts.heading,
      fontSize: 16,
      color: colors.primary,
      letterSpacing: 0.5,
    },
    footer: {
      marginTop: 'auto',
      paddingTop: 16,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 8,
    },
    footerText: { color: colors.text.secondary, fontSize: 15 },
    footerButton: { minHeight: 44, justifyContent: 'center' },
  });
