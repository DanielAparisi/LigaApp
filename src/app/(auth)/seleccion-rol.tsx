import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiagonalBlock } from '../../components/DiagonalBlock';
import { FormMessage, FormMessageContent } from '../../components/FormMessage';
import { LigaLogo } from '../../components/LigaLogo';
import { AppColors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { useAuth } from '../../providers/AuthProvider';
import { useTheme } from '../../providers/ThemeProvider';

type RoleOption = {
  id: 'arbitro' | 'jugador' | 'espectador';
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  features: string[];
};

const getRoles = (colors: AppColors): RoleOption[] => [
  {
    id: 'arbitro',
    title: 'Árbitro',
    description: 'Controla los partidos, edita actas y registra goles y tarjetas',
    icon: 'flag',
    accent: colors.roles.arbitro,
    features: ['Editar actas de partidos', 'Registrar goles y tarjetas', 'Control del juego'],
  },
  {
    id: 'jugador',
    title: 'Jugador',
    description: 'Accede a tus estadísticas personales, equipos y rendimiento',
    icon: 'person',
    accent: colors.roles.jugador,
    features: ['Ver estadísticas personales', 'Seguir tu equipo', 'Historial de partidos'],
  },
  {
    id: 'espectador',
    title: 'Espectador',
    description: 'Disfruta siguiendo la liga, resultados y clasificaciones',
    icon: 'eye',
    accent: colors.roles.espectador,
    features: ['Ver todos los partidos', 'Seguir clasificaciones', 'Estadísticas generales'],
  },
];

export default function SeleccionRol() {
  const { session, updateRole: persistRole } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const roles = useMemo(() => getRoles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<FormMessageContent | null>(null);

  const updateRole = async (role: 'jugador' | 'arbitro' | 'espectador') => {
    if (!session) {
      setMessage({ type: 'error', text: 'Sesión expirada. Por favor inicia sesión nuevamente.' });
      router.replace('/(auth)/login');
      return;
    }

    setMessage(null);
    setSelectedRole(role);
    setIsProcessing(true);

    try {
      const { error } = await persistRole(role);

      if (error) {
        console.error('Error updating role:', error);
        setMessage({ type: 'error', text: 'No se pudo guardar tu rol. Inténtalo de nuevo.' });
        setIsProcessing(false);
        setSelectedRole(null);
        return;
      }

      router.replace('/(app)/sedes');
    } catch (error) {
      console.error('Error updating role:', error);
      setMessage({ type: 'error', text: 'Ocurrió un error inesperado. Inténtalo de nuevo.' });
      setIsProcessing(false);
      setSelectedRole(null);
    }
  };

  return (
    <>
      <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} backgroundColor={colors.primary} />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
            <DiagonalBlock height={insets.top + 320} />
            <LigaLogo size={88} style={[styles.logo, { top: insets.top + 24 }]} />
            <Text style={styles.title}>{'Elige\ntu rol'}</Text>
            <View style={styles.tag}>
              <Text style={styles.tagText}>¿Quién eres en la liga?</Text>
            </View>
          </View>

          <View style={styles.rolesContainer}>
            {message && <FormMessage {...message} />}
            {roles.map((item) => {
              const isSelected = selectedRole === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.roleCard,
                    { borderLeftColor: item.accent },
                    isSelected && styles.roleCardSelected,
                  ]}
                  onPress={() => updateRole(item.id)}
                  activeOpacity={0.85}
                  disabled={isProcessing}
                >
                  <View style={styles.roleTop}>
                    <View style={[styles.roleIconBox, { backgroundColor: colors.background.primary }]}>
                      {isSelected ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Ionicons name={item.icon} size={26} color={item.accent} />
                      )}
                    </View>
                    <View style={styles.roleHeaderText}>
                      <Text style={styles.roleTitle}>{item.title}</Text>
                      <Text style={styles.roleDescription}>{item.description}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={20} color={colors.primary} />
                  </View>

                  <View style={styles.roleFeatures}>
                    {item.features.map((feat) => (
                      <Text key={feat} style={styles.featureText}>
                        • {feat}
                      </Text>
                    ))}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <Text style={styles.footerText}>
              Podrás cambiar tu rol más tarde desde tu perfil
            </Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContainer: { flexGrow: 1 },
    header: {
      minHeight: 320,
      paddingHorizontal: 24,
      justifyContent: 'flex-end',
      paddingBottom: 20,
    },
    logo: {
      position: 'absolute',
      right: 24,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 78,
      lineHeight: 76,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
    },
    tag: {
      alignSelf: 'flex-start',
      marginTop: 10,
      paddingHorizontal: 14,
      paddingVertical: 4,
      backgroundColor: colors.background.primary,
      transform: [{ skewX: '-10deg' }],
    },
    tagText: {
      fontFamily: Fonts.heading,
      fontSize: 16,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    rolesContainer: { paddingHorizontal: 24, paddingTop: 8, gap: 14 },
    roleCard: {
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 6,
      borderBottomRightRadius: 24,
      padding: 18,
      gap: 12,
    },
    roleCardSelected: {
      borderColor: colors.primary,
      borderWidth: 2,
      borderLeftWidth: 6,
    },
    roleTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    roleIconBox: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    roleHeaderText: { flex: 1, gap: 2 },
    roleTitle: {
      fontFamily: Fonts.display,
      fontSize: 28,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    roleDescription: { color: colors.text.secondary, fontSize: 13, lineHeight: 18 },
    roleFeatures: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 10,
      gap: 4,
    },
    featureText: { color: colors.text.secondary, fontSize: 13 },
    footer: { paddingHorizontal: 24, paddingTop: 20, alignItems: 'center' },
    footerText: { color: colors.text.disabled, fontSize: 13, textAlign: 'center' },
  });
