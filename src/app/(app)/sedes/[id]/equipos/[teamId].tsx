import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../../components/BottomNav';
import { AppColors, getContrastTextColor } from '../../../../../constants/colors';
import { Fonts } from '../../../../../constants/fonts';
import {
  getTeamById,
  LeaguePlayer,
  PlayerPosition,
  SEDE_NAMES,
} from '../../../../../constants/leagueData';
import { useTheme } from '../../../../../providers/ThemeProvider';

type PositionFilter = 'Todos' | PlayerPosition;
const POSITION_FILTERS: PositionFilter[] = ['Todos', 'POR', 'DEF', 'MED', 'DEL'];

const POSITION_LABELS: Record<PlayerPosition, string> = {
  POR: 'Portero',
  DEF: 'Defensa',
  MED: 'Medio',
  DEL: 'Delantero',
};

export default function EquipoDetailScreen() {
  const { id, teamId } = useLocalSearchParams<{ id: string; teamId: string }>();
  const sedeId = id ?? '1';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [positionFilter, setPositionFilter] = useState<PositionFilter>('Todos');

  const team = useMemo(
    () => (teamId ? getTeamById(sedeId, teamId) : undefined),
    [sedeId, teamId],
  );
  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;

  const filteredPlayers = useMemo(() => {
    if (!team) return [];
    if (positionFilter === 'Todos') return team.jugadores;
    return team.jugadores.filter((player) => player.posicion === positionFilter);
  }, [team, positionFilter]);

  const totalGoals = useMemo(
    () => (team ? team.jugadores.reduce((sum, p) => sum + p.goles, 0) : 0),
    [team],
  );

  if (!team) {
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
          <Ionicons name="shirt-outline" size={56} color={colors.text.disabled} />
          <Text style={styles.emptyTitle}>Equipo no encontrado</Text>
          <Text style={styles.emptyText}>
            No se pudo cargar la plantilla de este equipo.
          </Text>
        </View>
        <BottomNav sedeId={sedeId} active="equipos" />
      </View>
    );
  }

  const badgeTextColor = getContrastTextColor(team.color);

  const renderPlayer = ({ item }: { item: LeaguePlayer }) => (
    <TouchableOpacity
      style={styles.playerCard}
      onPress={() =>
        router.push(`/(app)/sedes/${sedeId}/equipos/jugadores/${item.id}` as Href)
      }
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${item.nombre}`}
    >
      <View style={styles.dorsalBox}>
        <Text style={styles.dorsalText}>{item.numero}</Text>
      </View>

      <View style={styles.playerBody}>
        <Text style={styles.playerName} numberOfLines={1}>
          {item.nombre}
        </Text>
        <View style={styles.playerMetaRow}>
          <View style={styles.posBadge}>
            <Text style={styles.posBadgeText}>{item.posicion}</Text>
          </View>
          <Text style={styles.playerMetaText}>{POSITION_LABELS[item.posicion]}</Text>
        </View>
      </View>

      <View style={styles.playerStats}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.partidos}</Text>
          <Text style={styles.statLabel}>PJ</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, item.goles > 0 && { color: colors.primary }]}>
            {item.goles}
          </Text>
          <Text style={styles.statLabel}>GOL</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.text.secondary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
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

        <View style={styles.teamHero}>
          <View style={[styles.heroBadge, { backgroundColor: team.color }]}>
            <Text style={[styles.heroBadgeText, { color: badgeTextColor }]}>
              {team.siglas}
            </Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.teamTitle} numberOfLines={2}>
              {team.nombre}
            </Text>
            <Text style={styles.heroMeta} numberOfLines={1}>
              Cap. {team.capitan} · {team.campo}
            </Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          {[
            { label: 'Plantilla', value: String(team.jugadores.length) },
            { label: 'Puntos', value: String(team.puntos) },
            { label: 'Partidos', value: String(team.jugados) },
            { label: 'Goles', value: String(totalGoals) },
          ].map((stat) => (
            <View key={stat.label} style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{stat.value}</Text>
              <Text style={styles.summaryLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.filterRow}>
          {POSITION_FILTERS.map((pos) => {
            const active = pos === positionFilter;
            return (
              <TouchableOpacity
                key={pos}
                style={[styles.filterTab, active && styles.filterTabActive]}
                onPress={() => setPositionFilter(pos)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {pos}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredPlayers}
        renderItem={renderPlayer}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={44} color={colors.text.disabled} />
            <Text style={styles.emptyText}>
              No hay jugadores en la posición {positionFilter}.
            </Text>
          </View>
        }
      />

      <BottomNav sedeId={sedeId} active="equipos" />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    header: { paddingHorizontal: 18, paddingBottom: 12, gap: 12 },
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
    teamHero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    heroBadge: {
      width: 60,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroBadgeText: {
      fontFamily: Fonts.display,
      fontSize: 26,
      letterSpacing: 0.5,
    },
    heroInfo: { flex: 1, gap: 2 },
    teamTitle: {
      fontFamily: Fonts.display,
      fontSize: 36,
      lineHeight: 38,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    heroMeta: {
      color: colors.text.secondary,
      fontSize: 13,
    },
    summaryRow: {
      flexDirection: 'row',
      gap: 8,
    },
    summaryCard: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 8,
      backgroundColor: colors.background.secondary,
      borderTopWidth: 3,
      borderTopColor: colors.primary,
      alignItems: 'center',
      gap: 2,
    },
    summaryValue: {
      fontFamily: Fonts.display,
      fontSize: 24,
      lineHeight: 26,
      color: colors.text.primary,
    },
    summaryLabel: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    filterRow: {
      flexDirection: 'row',
      gap: 8,
    },
    filterTab: {
      flex: 1,
      paddingVertical: 8,
      alignItems: 'center',
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterTabActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    filterTextActive: { color: colors.text.onPrimary },
    listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 8 },
    playerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    dorsalBox: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dorsalText: {
      fontFamily: Fonts.display,
      fontSize: 20,
      color: colors.primary,
    },
    playerBody: { flex: 1, gap: 3 },
    playerName: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    playerMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    posBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      backgroundColor: colors.background.primary,
    },
    posBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.primary,
    },
    playerMetaText: {
      fontSize: 12,
      color: colors.text.secondary,
    },
    playerStats: { flexDirection: 'row', gap: 12 },
    statBox: { alignItems: 'center', minWidth: 28 },
    statValue: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      color: colors.text.primary,
    },
    statLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.text.disabled,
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
