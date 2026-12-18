/**
 * 🎯 HOME DE SEDE ESPECÍFICA
 * 
 * RUTA: /(app)/sedes/[id]
 * OBJETIVO: Pantalla principal de una liga específica
 * 
 * QUÉ IMPLEMENTAR:
 * 1. useLocalSearchParams() para obtener id
 * 2. useSedeById(id) para datos de la sede
 * 3. Menú principal con navegación a:
 *    - /(app)/sedes/[id]/comunidad
 *    - /(app)/sedes/[id]/informacion
 *    - /(app)/sedes/[id]/clasificacion
 *    - /(app)/sedes/[id]/goleadores
 *    - /(app)/sedes/[id]/equipos
 *    - /(app)/sedes/[id]/jornadas/partidos
 *    - /(app)/sedes/[id]/jornadas/jugadores
 * 4. Header con nombre de la liga
 * 5. Accesos rápidos según rol de usuario
 * 
 * COMPONENTES:
 * - Grid/List de opciones
 * - TouchableOpacity para navegación
 * - Iconos para cada sección
 */

import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../components/BottomNav';
import { DiagonalBlock } from '../../../../components/DiagonalBlock';
import { JuicePressable, LivePulseDot } from '../../../../components/Juice';
import { AppColors } from '../../../../constants/colors';
import { Fonts } from '../../../../constants/fonts';
import { getMatchesBySede } from '../../../../constants/leagueData';
import { useAuth } from '../../../../providers/AuthProvider';
import { useTheme } from '../../../../providers/ThemeProvider';

type IconName = keyof typeof Ionicons.glyphMap;
type TileTone = 'primary' | 'light' | 'dark';

interface MenuOption {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  path: string;
  tone: TileTone;
  isWide?: boolean;
  permission: string;
}

const SEDE_TEAMS_PREVIEW: Record<string, { id: string; name: string; division: string; players: number }[]> = {
  '1': [
    { id: '1', name: 'Atlético Barrio', division: '1ª Div', players: 14 },
    { id: '2', name: 'Rayo Alcarria', division: '1ª Div', players: 13 },
    { id: '3', name: 'Deportivo Centro', division: '1ª Div', players: 15 },
    { id: '4', name: 'Real F7', division: '1ª Div', players: 12 },
    { id: '5', name: 'Inter Barrio', division: '2ª Div', players: 14 },
  ],
  '2': [
    { id: '1', name: 'Atlético Barrio', division: '1ª Div', players: 13 },
    { id: '2', name: 'Rayo Alcarria', division: '1ª Div', players: 14 },
    { id: '3', name: 'Inter Barrio', division: '2ª Div', players: 12 },
    { id: '4', name: 'Furia Roja', division: '2ª Div', players: 13 },
  ],
};

export default function SedeHomePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { role, hasPermission } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const toneStyles = useMemo(() => createToneStyles(colors), [colors]);

  const menuOptions: MenuOption[] = [
    { id: 'clasificacion', title: 'Clasificación', description: 'Tabla de posiciones', icon: 'trophy', path: 'clasificacion', tone: 'primary', isWide: true, permission: 'view_public_info' },
    { id: 'goleadores', title: 'Goleadores', description: 'Pichichi', icon: 'football', path: 'goleadores', tone: 'light', permission: 'view_public_info' },
    { id: 'equipos', title: 'Equipos', description: 'Plantillas', icon: 'shirt', path: 'equipos', tone: 'dark', permission: 'view_public_info' },
    { id: 'partidos', title: 'Partidos', description: 'Calendario y resultados', icon: 'calendar', path: 'jornadas/partidos', tone: 'dark', isWide: true, permission: 'view_public_info' },
    { id: 'comunidad', title: 'Comunidad', description: 'La grada', icon: 'people', path: 'comunidad', tone: 'dark', permission: 'view_public_info' },
    { id: 'jugadores', title: 'Stats', description: 'Jugadores', icon: 'stats-chart', path: 'jornadas/jugadores', tone: 'dark', permission: role === 'jugador' ? 'view_own_stats' : 'view_public_info' },
    { id: 'informacion', title: 'Info', description: 'La liga', icon: 'information-circle', path: 'informacion', tone: 'dark', permission: 'view_public_info' },
  ];

  const quickActions: { id: string; title: string; icon: IconName; path: string; permission: string }[] = [
    { id: 'edit-match', title: 'Editar partidos', icon: 'pencil', path: 'jornadas/partidos', permission: 'edit_match' },
    { id: 'manage-teams', title: 'Gestionar equipos', icon: 'settings', path: 'equipos', permission: 'admin_actions' },
  ];

  const openSection = (path: string) => router.push(`/(app)/sedes/${id}/${path}` as Href);

  const featuredMatch = useMemo(() => {
    const matches = getMatchesBySede(id ?? '1');
    return (
      matches.find((m) => m.estado === 'en_vivo') ??
      matches.find((m) => m.estado === 'programado') ??
      matches[0]
    );
  }, [id]);

  const availableOptions = menuOptions.filter((option) => hasPermission(option.permission));
  const availableQuickActions = quickActions.filter((action) => hasPermission(action.permission));

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <DiagonalBlock height={insets.top + 290} />
        <View style={[styles.content, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Liga Sede {id}</Text>

          <JuicePressable
            style={styles.matchCard}
            onPress={() =>
              featuredMatch
                ? openSection(`partidos/${featuredMatch.id}`)
                : openSection('jornadas/partidos')
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {featuredMatch?.estado === 'en_vivo' ? (
                <LivePulseDot color={colors.status.error} size={6} />
              ) : null}
              <Text style={styles.matchLabel}>
                {featuredMatch
                  ? featuredMatch.estado === 'en_vivo'
                    ? `En vivo · ${featuredMatch.minutoActual ?? 1}' · ${featuredMatch.division}`
                    : `Próximo partido · ${featuredMatch.fecha} · ${featuredMatch.hora}`
                  : 'Próximo partido · Por confirmar'}
              </Text>
            </View>
            <View style={styles.matchTeams}>
              <Text style={styles.matchTeam} numberOfLines={1}>
                {featuredMatch ? featuredMatch.local.nombre : 'Local'}
              </Text>
              <Text style={styles.versus}>
                {featuredMatch && featuredMatch.golesLocal !== null && featuredMatch.golesVisitante !== null
                  ? `${featuredMatch.golesLocal} - ${featuredMatch.golesVisitante}`
                  : 'VS'}
              </Text>
              <Text style={styles.matchTeam} numberOfLines={1}>
                {featuredMatch ? featuredMatch.visitante.nombre : 'Visitante'}
              </Text>
            </View>
          </JuicePressable>

          <TouchableOpacity
            style={styles.standingsPreview}
            onPress={() => openSection('clasificacion')}
            activeOpacity={0.85}
          >
            <View style={styles.standingsHeader}>
              <Text style={styles.standingsTitle}>Clasificación · 1ª Div</Text>
              <Text style={styles.standingsLink}>Ver tabla →</Text>
            </View>
            {[
              { pos: 1, team: 'Atlético Barrio', pj: 10, pts: 28 },
              { pos: 2, team: 'Rayo Alcarria', pj: 10, pts: 25 },
              { pos: 3, team: 'Deportivo Centro', pj: 10, pts: 22 },
            ].map((row) => (
              <View key={row.pos} style={styles.standingsRow}>
                <Text style={styles.standingsPos}>{row.pos}</Text>
                <Text style={styles.standingsTeam} numberOfLines={1}>{row.team}</Text>
                <Text style={styles.standingsMeta}>{row.pj} PJ</Text>
                <Text style={styles.standingsPts}>{row.pts} pts</Text>
              </View>
            ))}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.teamsPreview}
            onPress={() => openSection('equipos')}
            activeOpacity={0.85}
          >
            <View style={styles.standingsHeader}>
              <Text style={styles.standingsTitle}>Equipos de la sede</Text>
              <Text style={styles.standingsLink}>Ver todos →</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.teamsStrip}
            >
              {(SEDE_TEAMS_PREVIEW[id] ?? SEDE_TEAMS_PREVIEW['1']).map((team) => (
                <View key={team.id} style={styles.teamChip}>
                  <View style={styles.teamChipBadge}>
                    <Text style={styles.teamChipBadgeText}>
                      {team.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.teamChipName} numberOfLines={1}>
                    {team.name}
                  </Text>
                  <Text style={styles.teamChipMeta}>
                    {team.division} · {team.players} jug.
                  </Text>
                </View>
              ))}
            </ScrollView>
          </TouchableOpacity>

          {availableQuickActions.length > 0 && (
            <View style={styles.quickActions}>
              {availableQuickActions.map((action) => (
                <TouchableOpacity key={action.id} style={styles.quickAction} onPress={() => openSection(action.path)}>
                  <Ionicons name={action.icon} size={20} color={colors.primary} />
                  <Text style={styles.quickActionText}>{action.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.grid}>
            {availableOptions.map((option) => {
              const color = option.tone === 'dark' ? colors.text.primary : colors.text.onPrimary;
              return (
                <Pressable
                  key={option.id}
                  style={({ pressed }) => [
                    styles.tile,
                    option.isWide && styles.tileWide,
                    toneStyles[option.tone],
                    pressed && styles.pressed,
                  ]}
                  onPress={() => openSection(option.path)}
                  accessibilityRole="button"
                >
                  <Ionicons name={option.icon} size={28} color={color} />
                  <View>
                    <Text style={[styles.tileTitle, !option.isWide && styles.tileTitleSmall, { color }]}>
                      {option.title}
                    </Text>
                    <Text style={[styles.tileDescription, { color }]}>{option.description}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <BottomNav sedeId={id} active="liga" />
    </View>
  );
}

const createToneStyles = (colors: AppColors) =>
  StyleSheet.create({
    primary: { backgroundColor: colors.primary },
    light: { backgroundColor: colors.secondary },
    dark: { backgroundColor: colors.background.secondary },
  });

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { paddingBottom: 24 },
    content: { paddingHorizontal: 18, gap: 14 },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background.primary,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 52,
      lineHeight: 52,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
    },
    matchCard: {
      padding: 14,
      gap: 12,
      backgroundColor: colors.background.primary,
      borderWidth: 3,
      borderColor: colors.secondary,
    },
    matchLabel: { fontFamily: Fonts.heading, fontSize: 17, textTransform: 'uppercase', color: colors.primary },
    matchTeams: { flexDirection: 'row', alignItems: 'center' },
    matchTeam: {
      flex: 1,
      textAlign: 'center',
      fontFamily: Fonts.display,
      fontSize: 24,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    versus: { width: 70, textAlign: 'center', fontFamily: Fonts.display, fontSize: 48, color: colors.primary },
    standingsPreview: {
      padding: 14,
      gap: 8,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    standingsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    standingsTitle: {
      fontFamily: Fonts.heading,
      fontSize: 16,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    standingsLink: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.primary,
    },
    standingsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 2 },
    standingsPos: { width: 20, fontFamily: Fonts.display, fontSize: 18, color: colors.primary },
    standingsTeam: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text.primary },
    standingsMeta: { fontSize: 12, color: colors.text.secondary },
    standingsPts: { fontFamily: Fonts.display, fontSize: 18, color: colors.text.primary },
    teamsPreview: {
      padding: 14,
      gap: 10,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    teamsStrip: { gap: 10, paddingTop: 2 },
    teamChip: {
      width: 132,
      padding: 10,
      gap: 6,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    teamChipBadge: {
      width: 30,
      height: 30,
      borderRadius: 4,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    teamChipBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.text.onPrimary,
    },
    teamChipName: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    teamChipMeta: { fontSize: 11, color: colors.text.secondary },
    quickActions: { flexDirection: 'row', gap: 8 },
    quickAction: {
      flex: 1,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 14,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    quickActionText: { fontFamily: Fonts.heading, fontSize: 16, textTransform: 'uppercase', color: colors.text.primary },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tile: { flexGrow: 1, flexBasis: '29%', minHeight: 116, padding: 14, justifyContent: 'space-between' },
    tileWide: { flexBasis: '60%' },
    pressed: { opacity: 0.75 },
    tileTitle: { fontFamily: Fonts.display, fontSize: 26, textTransform: 'uppercase' },
    tileTitleSmall: { fontSize: 19 },
    tileDescription: { fontSize: 13, fontWeight: '600' },
  });
