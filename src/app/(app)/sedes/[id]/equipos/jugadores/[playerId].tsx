import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../../../components/BottomNav';
import { AppColors, getContrastTextColor } from '../../../../../../constants/colors';
import { Fonts } from '../../../../../../constants/fonts';
import {
  getPlayerById,
  PlayerPosition,
  SEDE_NAMES,
} from '../../../../../../constants/leagueData';
import { useTheme } from '../../../../../../providers/ThemeProvider';

const POSITION_LABELS: Record<PlayerPosition, string> = {
  POR: 'Portero',
  DEF: 'Defensa',
  MED: 'Centrocampista',
  DEL: 'Delantero',
};

export default function JugadorDetailScreen() {
  const { id, playerId } = useLocalSearchParams<{ id: string; playerId: string }>();
  const sedeId = id ?? '1';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const data = useMemo(
    () => (playerId ? getPlayerById(sedeId, playerId) : undefined),
    [sedeId, playerId],
  );
  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;

  if (!data) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.onPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="person-outline" size={56} color={colors.text.disabled} />
          <Text style={styles.emptyTitle}>Jugador no encontrado</Text>
          <Text style={styles.emptyText}>
            No se pudieron cargar los datos de este jugador.
          </Text>
        </View>
        <BottomNav sedeId={sedeId} active="equipos" />
      </View>
    );
  }

  const { player, team, stats } = data;
  const dorsalTextColor = getContrastTextColor(team.color);

  const mainStats = [
    { label: 'Partidos', value: String(player.partidos), highlight: false },
    { label: 'Goles', value: String(player.goles), highlight: player.goles > 0 },
    { label: 'Asist.', value: String(stats.asistencias), highlight: false },
    { label: 'Minutos', value: `${stats.minutos}'`, highlight: false },
  ];

  const disciplineStats = [
    { label: 'Goles / PJ', value: stats.golesPorPartido, color: colors.text.primary },
    { label: 'Amarillas', value: String(stats.amarillas), color: colors.status.warning },
    { label: 'Rojas', value: String(stats.rojas), color: colors.status.error },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.onPrimary} />
          </TouchableOpacity>
          <View style={styles.sedePill}>
            <Text style={styles.sedePillText}>
              {sedeName} · {team.division}
            </Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={[styles.dorsalHero, { backgroundColor: team.color }]}>
            <Text style={[styles.dorsalHeroNumber, { color: dorsalTextColor }]}>
              {player.numero}
            </Text>
            <Text style={[styles.dorsalHeroPos, { color: dorsalTextColor }]}>
              {player.posicion}
            </Text>
          </View>

          <View style={styles.heroBody}>
            <Text style={styles.playerName} numberOfLines={2}>
              {player.nombre}
            </Text>
            <Text style={styles.playerRole}>{POSITION_LABELS[player.posicion]}</Text>

            <TouchableOpacity
              style={styles.teamChip}
              onPress={() =>
                router.push(`/(app)/sedes/${sedeId}/equipos/${team.id}` as Href)
              }
              activeOpacity={0.75}
            >
              <View style={[styles.teamDot, { backgroundColor: team.color }]} />
              <Text style={styles.teamChipText} numberOfLines={1}>
                {team.nombre}
              </Text>
              <Ionicons name="chevron-forward" size={14} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Temporada actual</Text>
        <View style={styles.statsGrid}>
          {mainStats.map((item) => (
            <View key={item.label} style={styles.statCard}>
              <Text
                style={[
                  styles.statValue,
                  item.highlight && { color: colors.primary },
                ]}
              >
                {item.value}
              </Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.disciplineRow}>
          {disciplineStats.map((item) => (
            <View key={item.label} style={styles.disciplineCard}>
              <Text style={[styles.disciplineValue, { color: item.color }]}>
                {item.value}
              </Text>
              <Text style={styles.disciplineLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Últimos partidos</Text>
        <View style={styles.historyList}>
          {stats.ultimosPartidos.map((match) => (
            <View key={match.jornada} style={styles.historyRow}>
              <View style={styles.jornadaBadge}>
                <Text style={styles.jornadaText}>J{match.jornada}</Text>
              </View>

              <View style={styles.historyBody}>
                <Text style={styles.rivalText} numberOfLines={1}>
                  vs {match.rival}
                </Text>
                <Text style={styles.resultText}>Marcador {match.resultado}</Text>
              </View>

              <View style={styles.historyEvents}>
                {match.goles > 0 && (
                  <View style={styles.eventPill}>
                    <Ionicons name="football" size={13} color={colors.primary} />
                    <Text style={styles.eventText}>{match.goles}</Text>
                  </View>
                )}
                {match.tarjeta && (
                  <View
                    style={[
                      styles.cardIndicator,
                      {
                        backgroundColor:
                          match.tarjeta === 'amarilla'
                            ? colors.status.warning
                            : colors.status.error,
                      },
                    ]}
                  />
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <BottomNav sedeId={sedeId} active="equipos" />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    header: { paddingHorizontal: 18, paddingBottom: 12 },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 28, gap: 14 },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    sedePill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    sedePillText: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    heroCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 14,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    dorsalHero: {
      width: 72,
      height: 84,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    dorsalHeroNumber: {
      fontFamily: Fonts.display,
      fontSize: 38,
      lineHeight: 40,
    },
    dorsalHeroPos: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1,
    },
    heroBody: { flex: 1, gap: 4 },
    playerName: {
      fontFamily: Fonts.display,
      fontSize: 32,
      lineHeight: 34,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    playerRole: {
      fontSize: 13,
      fontWeight: '700',
      textTransform: 'uppercase',
      color: colors.primary,
    },
    teamChip: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 6,
      marginTop: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    teamDot: { width: 8, height: 8, borderRadius: 4 },
    teamChipText: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    sectionTitle: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      textTransform: 'uppercase',
      color: colors.text.secondary,
      marginTop: 4,
    },
    statsGrid: { flexDirection: 'row', gap: 8 },
    statCard: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 6,
      backgroundColor: colors.background.secondary,
      borderTopWidth: 3,
      borderTopColor: colors.primary,
      alignItems: 'center',
      gap: 2,
    },
    statValue: {
      fontFamily: Fonts.display,
      fontSize: 26,
      lineHeight: 28,
      color: colors.text.primary,
    },
    statLabel: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    disciplineRow: { flexDirection: 'row', gap: 8 },
    disciplineCard: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 8,
      backgroundColor: colors.background.secondary,
      alignItems: 'center',
      gap: 2,
    },
    disciplineValue: {
      fontFamily: Fonts.heading,
      fontSize: 20,
    },
    disciplineLabel: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      color: colors.text.disabled,
    },
    historyList: { gap: 8 },
    historyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    jornadaBadge: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    jornadaText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      color: colors.primary,
    },
    historyBody: { flex: 1, gap: 2 },
    rivalText: {
      fontFamily: Fonts.heading,
      fontSize: 17,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    resultText: { fontSize: 12, color: colors.text.secondary },
    historyEvents: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    eventPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      backgroundColor: colors.background.primary,
    },
    eventText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      color: colors.text.primary,
    },
    cardIndicator: {
      width: 11,
      height: 15,
      borderRadius: 2,
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 10,
    },
    emptyTitle: {
      fontFamily: Fonts.heading,
      fontSize: 22,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    emptyText: {
      fontSize: 14,
      color: colors.text.secondary,
      textAlign: 'center',
    },
  });
