import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACCENT_COLORS, AppColors, getContrastTextColor, ThemePreference } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { useAuth } from '../../providers/AuthProvider';
import { useTheme } from '../../providers/ThemeProvider';

const THEMES: ThemePreference[] = ['Oscuro', 'Claro', 'Sistema'];

export default function PerfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, role, fullName } = useAuth();
  const { colors, isDark, themePreference, setThemePreference, accentColor, setAccentColor } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Estados locales todavía solo visuales
  const [notifyGoals, setNotifyGoals] = useState(true);
  const [notifyMatches, setNotifyMatches] = useState(true);

  const roleLabel =
    role === 'arbitro'
      ? 'Árbitro'
      : role === 'jugador'
      ? 'Jugador'
      : role === 'espectador'
      ? 'Espectador'
      : role === 'admin'
      ? 'Admin'
      : 'Sin rol';

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background.primary}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.onPrimary} />
          </TouchableOpacity>
          <View style={styles.previewBadge}>
            <Text style={styles.previewBadgeText}>
              {isDark ? 'MODO OSCURO' : 'MODO CLARO · AZUL MARINO'}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>
          Mi <Text style={styles.titleAccent}>Perfil</Text>
        </Text>
        <Text style={styles.subtitle}>
          Personaliza tu experiencia en la liga.
        </Text>

        {/* Tarjeta de usuario */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={34} color={colors.text.onPrimary} />
          </View>
          <View style={styles.profileInfo}>
            {fullName ? <Text style={styles.profileName} numberOfLines={1}>{fullName}</Text> : null}
            <Text style={styles.profileEmail} numberOfLines={1}>
              {session?.user?.email ?? 'usuario@liga.app'}
            </Text>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{roleLabel}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editChip} activeOpacity={0.7}>
            <Ionicons name="camera-outline" size={18} color={colors.text.secondary} />
          </TouchableOpacity>
        </View>

        {/* Sección Apariencia */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apariencia</Text>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Tema de la app</Text>
            <View style={styles.optionRow}>
              {THEMES.map((theme) => {
                const active = themePreference === theme;
                return (
                  <TouchableOpacity
                    key={theme}
                    style={[styles.optionChip, active && styles.optionChipActive]}
                    onPress={() => setThemePreference(theme)}
                  >
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {theme}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Color destacado</Text>
            <View style={styles.colorRow}>
              <TouchableOpacity
                style={[
                  styles.autoColorChip,
                  accentColor === null && styles.optionChipActive,
                ]}
                onPress={() => setAccentColor(null)}
              >
                <Text
                  style={[
                    styles.optionText,
                    accentColor === null && styles.optionTextActive,
                  ]}
                >
                  Auto
                </Text>
              </TouchableOpacity>
              {ACCENT_COLORS.map((color) => {
                const active = accentColor === color;
                return (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorDot,
                      { backgroundColor: color },
                      active && styles.colorDotActive,
                    ]}
                    onPress={() => setAccentColor(color)}
                    accessibilityLabel={`Color ${color}`}
                  >
                    {active && (
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color={getContrastTextColor(color)}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Sección Datos deportivos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ficha deportiva</Text>
          <View style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="shirt-outline" size={20} color={colors.primary} />
                <View>
                  <Text style={styles.menuTitle}>Equipo favorito</Text>
                  <Text style={styles.menuHint}>Próximamente</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.text.secondary} />
            </View>

            <View style={styles.divider} />

            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="pricetag-outline" size={20} color={colors.primary} />
                <View>
                  <Text style={styles.menuTitle}>Apodo y dorsal</Text>
                  <Text style={styles.menuHint}>Próximamente</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.text.secondary} />
            </View>
          </View>
        </View>

        {/* Sección Notificaciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificaciones</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.menuTitle}>Goles y tarjetas</Text>
                <Text style={styles.menuHint}>Avisos en directo de tus partidos</Text>
              </View>
              <Switch
                value={notifyGoals}
                onValueChange={setNotifyGoals}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.text.onPrimary}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.menuTitle}>Recordatorio de jornada</Text>
                <Text style={styles.menuHint}>1 hora antes del inicio</Text>
              </View>
              <Switch
                value={notifyMatches}
                onValueChange={setNotifyMatches}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.text.onPrimary}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { paddingHorizontal: 18, gap: 18 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    previewBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    previewBadgeText: {
      color: colors.text.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 54,
      lineHeight: 54,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    titleAccent: { color: colors.primary },
    subtitle: { color: colors.text.secondary, fontSize: 14, marginTop: -8 },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 16,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 5,
      borderLeftColor: colors.primary,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileInfo: { flex: 1, gap: 4 },
    profileName: {
      fontFamily: Fonts.heading,
      fontSize: 22,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    profileEmail: { color: colors.text.secondary, fontSize: 13 },
    rolePill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 3,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    rolePillText: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.primary,
    },
    editChip: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    section: { gap: 8 },
    sectionTitle: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    card: {
      padding: 16,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.border,
      gap: 10,
    },
    fieldLabel: { color: colors.text.primary, fontSize: 14, fontWeight: '600' },
    optionRow: { flexDirection: 'row', gap: 10 },
    optionChip: {
      flex: 1,
      paddingVertical: 10,
      alignItems: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    optionChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    optionText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    optionTextActive: { color: colors.text.onPrimary },
    colorRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
    autoColorChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    colorDot: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    colorDotActive: { borderWidth: 3, borderColor: colors.text.primary },
    menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
    menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    menuTitle: { color: colors.text.primary, fontSize: 15, fontWeight: '600' },
    menuHint: { color: colors.text.secondary, fontSize: 12 },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    switchTextWrap: { flex: 1, gap: 2 },
  });
