import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../../components/BottomNav';
import {
  JuicePressable,
  LivePulseDot,
  StaggerFadeIn,
} from '../../../../../components/Juice';
import { AppColors, getContrastTextColor } from '../../../../../constants/colors';
import { Fonts } from '../../../../../constants/fonts';
import {
  getMatchesBySede,
  LeagueMatch,
  MatchStatus,
  SEDE_DIVISIONS,
  SEDE_NAMES,
} from '../../../../../constants/leagueData';
import { useHaptic } from '../../../../../hooks/useHaptic';
import { useTheme } from '../../../../../providers/ThemeProvider';

type StatusFilter = 'todos' | MatchStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'en_vivo', label: 'En vivo' },
  { id: 'programado', label: 'Próximos' },
  { id: 'finalizado', label: 'Finalizados' },
];

export default function PartidosScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sedeId = id ?? '1';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { selection } = useHaptic();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;
  const divisions = useMemo(
    () => ['Todas', ...(SEDE_DIVISIONS[sedeId] ?? ['1ª División'])],
    [sedeId],
  );
  const allMatches = useMemo(() => getMatchesBySede(sedeId), [sedeId]);

  const jornadas = useMemo(() => {
    const unique = Array.from(new Set(allMatches.map((m) => m.jornada))).sort(
      (a, b) => a - b,
    );
    return ['Todas', ...unique.map((j) => `J${j}`)] as string[];
  }, [allMatches]);

  const [selectedDivision, setSelectedDivision] = useState('Todas');
  const [selectedJornada, setSelectedJornada] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [search, setSearch] = useState('');

  const filteredMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMatches.filter((m) => {
      if (selectedDivision !== 'Todas' && m.division !== selectedDivision) {
        return false;
      }
      if (selectedJornada !== 'Todas' && `J${m.jornada}` !== selectedJornada) {
        return false;
      }
      if (statusFilter !== 'todos' && m.estado !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack =
          `${m.local.nombre} ${m.visitante.nombre} ${m.campo} ${m.division}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allMatches, selectedDivision, selectedJornada, statusFilter, search]);

  const counts = useMemo(() => {
    const live = allMatches.filter((m) => m.estado === 'en_vivo').length;
    const upcoming = allMatches.filter((m) => m.estado === 'programado').length;
    return { total: allMatches.length, live, upcoming };
  }, [allMatches]);

  const openMatch = (matchId: string) => {
    router.push(`/(app)/sedes/${sedeId}/partidos/${matchId}` as Href);
  };

  const renderStatusBadge = (match: LeagueMatch) => {
    if (match.estado === 'en_vivo') {
      return (
        <View style={[styles.statusBadge, { backgroundColor: colors.status.error }]}>
          <LivePulseDot color="#FFFFFF" size={6} />
          <Text style={[styles.statusText, { color: colors.text.onPrimary }]}>
            EN VIVO · {match.minutoActual ?? 1}&apos;
          </Text>
        </View>
      );
    }
    if (match.estado === 'finalizado') {
      return (
        <View style={[styles.statusBadge, styles.statusFinished]}>
          <Text style={[styles.statusText, { color: colors.text.secondary }]}>
            FINAL
          </Text>
        </View>
      );
    }
    return (
      <View style={[styles.statusBadge, { backgroundColor: colors.primary }]}>
        <Text
          style={[
            styles.statusText,
            { color: getContrastTextColor(colors.primary) },
          ]}
        >
          {match.hora}
        </Text>
      </View>
    );
  };

  const renderMatchCard = ({
    item,
    index,
  }: {
    item: LeagueMatch;
    index: number;
  }) => {
    const localTextColor = getContrastTextColor(item.local.color);
    const awayTextColor = getContrastTextColor(item.visitante.color);
    const isLive = item.estado === 'en_vivo';
    const hasScore = item.golesLocal !== null && item.golesVisitante !== null;

    return (
      <StaggerFadeIn index={index}>
        <JuicePressable
          style={[styles.matchCard, isLive && styles.matchCardLive]}
          onPress={() => openMatch(item.id)}
          accessibilityLabel={`${item.local.nombre} contra ${item.visitante.nombre}`}
        >
        <View style={styles.cardTop}>
          <Text style={styles.cardMeta}>
            JORNADA {item.jornada} · {item.division}
          </Text>
          {renderStatusBadge(item)}
        </View>

        <View style={styles.matchupRow}>
          <View style={styles.teamSide}>
            <View style={[styles.siglasBox, { backgroundColor: item.local.color }]}>
              <Text style={[styles.siglasText, { color: localTextColor }]}>
                {item.local.siglas}
              </Text>
            </View>
            <Text style={styles.teamName} numberOfLines={2}>
              {item.local.nombre}
            </Text>
          </View>

          <View style={styles.scoreBox}>
            {hasScore ? (
              <Text style={[styles.scoreText, isLive && { color: colors.status.error }]}>
                {item.golesLocal} - {item.golesVisitante}
              </Text>
            ) : (
              <Text style={styles.vsText}>VS</Text>
            )}
          </View>

          <View style={[styles.teamSide, styles.teamSideRight]}>
            <Text style={[styles.teamName, styles.teamNameRight]} numberOfLines={2}>
              {item.visitante.nombre}
            </Text>
            <View style={[styles.siglasBox, { backgroundColor: item.visitante.color }]}>
              <Text style={[styles.siglasText, { color: awayTextColor }]}>
                {item.visitante.siglas}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerInfo}>
            <Ionicons name="calendar-outline" size={13} color={colors.text.secondary} />
            <Text style={styles.footerText}>
              {item.fecha} · {item.hora}
            </Text>
            <Text style={styles.footerDot}>•</Text>
            <Ionicons name="location-outline" size={13} color={colors.text.secondary} />
            <Text style={styles.footerText} numberOfLines={1}>
              {item.campo}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </View>
        </JuicePressable>
      </StaggerFadeIn>
    );
  };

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
            <Text style={styles.sedePillText}>{sedeName}</Text>
          </View>
        </View>

        <Text style={styles.title}>Partidos</Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{counts.total}</Text>
            <Text style={styles.summaryLabel}>Partidos</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.status.error }]}>
              {counts.live}
            </Text>
            <Text style={styles.summaryLabel}>En vivo</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              {counts.upcoming}
            </Text>
            <Text style={styles.summaryLabel}>Próximos</Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar equipo o campo..."
            placeholderTextColor={colors.text.disabled}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 ? (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.text.secondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {divisions.map((div) => {
            const active = selectedDivision === div;
            return (
              <TouchableOpacity
                key={div}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  selection();
                  setSelectedDivision(div);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {div}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {jornadas.map((j) => {
            const active = selectedJornada === j;
            return (
              <TouchableOpacity
                key={j}
                style={[styles.subChip, active && styles.subChipActive]}
                onPress={() => {
                  selection();
                  setSelectedJornada(j);
                }}
              >
                <Text style={[styles.subChipText, active && styles.subChipTextActive]}>
                  {j}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {STATUS_FILTERS.map((sf) => {
            const active = statusFilter === sf.id;
            return (
              <TouchableOpacity
                key={sf.id}
                style={[styles.subChip, active && styles.subChipActive]}
                onPress={() => {
                  selection();
                  setStatusFilter(sf.id);
                }}
              >
                <Text style={[styles.subChipText, active && styles.subChipTextActive]}>
                  {sf.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredMatches}
        keyExtractor={(item) => item.id}
        renderItem={renderMatchCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={colors.text.disabled} />
            <Text style={styles.emptyTitle}>Sin partidos</Text>
            <Text style={styles.emptyText}>
              No hay partidos que coincidan con los filtros seleccionados.
            </Text>
          </View>
        }
      />

      <BottomNav sedeId={sedeId} active="partidos" />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    header: { paddingHorizontal: 18, paddingBottom: 10, gap: 10 },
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
    title: {
      fontFamily: Fonts.display,
      fontSize: 38,
      lineHeight: 40,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    summaryItem: { flex: 1, alignItems: 'center' },
    summaryValue: {
      fontFamily: Fonts.display,
      fontSize: 22,
      lineHeight: 24,
      color: colors.text.primary,
    },
    summaryLabel: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    summaryDivider: {
      width: 1,
      height: 24,
      backgroundColor: colors.border,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: 42,
    },
    searchInput: {
      flex: 1,
      color: colors.text.primary,
      fontSize: 14,
    },
    chipsRow: { gap: 8, paddingVertical: 2 },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    chipTextActive: {
      color: getContrastTextColor(colors.primary),
    },
    subChip: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: colors.background.secondary,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    subChipActive: {
      borderBottomColor: colors.primary,
    },
    subChipText: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    subChipTextActive: {
      color: colors.primary,
    },
    listContent: {
      paddingHorizontal: 18,
      paddingTop: 4,
      paddingBottom: 24,
      gap: 10,
    },
    matchCard: {
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      padding: 12,
      gap: 10,
    },
    matchCardLive: {
      borderLeftColor: colors.status.error,
    },
    cardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    cardMeta: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    statusFinished: {
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    liveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#FFFFFF',
    },
    statusText: {
      fontFamily: Fonts.heading,
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    matchupRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    teamSide: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    teamSideRight: {
      justifyContent: 'flex-end',
    },
    siglasBox: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
    },
    siglasText: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      letterSpacing: 0.5,
    },
    teamName: {
      flex: 1,
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    teamNameRight: {
      textAlign: 'right',
    },
    scoreBox: {
      minWidth: 58,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 4,
      paddingHorizontal: 6,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    scoreText: {
      fontFamily: Fonts.display,
      fontSize: 22,
      lineHeight: 24,
      color: colors.text.primary,
    },
    vsText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      color: colors.text.secondary,
    },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 8,
    },
    footerInfo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    footerText: {
      fontSize: 12,
      color: colors.text.secondary,
    },
    footerDot: {
      fontSize: 12,
      color: colors.text.disabled,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
      gap: 8,
    },
    emptyTitle: {
      fontFamily: Fonts.heading,
      fontSize: 20,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    emptyText: {
      fontSize: 13,
      color: colors.text.secondary,
      textAlign: 'center',
      paddingHorizontal: 24,
    },
  });
