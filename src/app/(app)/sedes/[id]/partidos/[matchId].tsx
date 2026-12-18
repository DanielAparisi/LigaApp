import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../../components/BottomNav';
import {
  JuicePressable,
  LivePulseDot,
  ScorePopText,
  StaggerFadeIn,
} from '../../../../../components/Juice';
import { GenericModal } from '../../../../../components/Modals';
import { AppColors, getContrastTextColor } from '../../../../../constants/colors';
import { Fonts } from '../../../../../constants/fonts';
import {
  getMatchById,
  LeaguePlayer,
  MatchEvent,
  MatchStatus,
  SEDE_NAMES,
} from '../../../../../constants/leagueData';
import { useHaptic } from '../../../../../hooks/useHaptic';
import { useAuth } from '../../../../../providers/AuthProvider';
import { useTheme } from '../../../../../providers/ThemeProvider';

type DetailTab = 'eventos' | 'alineaciones';

const STATUS_OPTIONS: { id: MatchStatus; label: string }[] = [
  { id: 'programado', label: 'Programado' },
  { id: 'en_vivo', label: 'En vivo' },
  { id: 'finalizado', label: 'Finalizado' },
];

export default function MatchDetailScreen() {
  const { id, matchId } = useLocalSearchParams<{ id: string; matchId: string }>();
  const sedeId = id ?? '1';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hasPermission } = useAuth();
  const { colors, isDark } = useTheme();
  const { selection, medium, success } = useHaptic();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const baseMatch = useMemo(
    () => (matchId ? getMatchById(sedeId, matchId) : undefined),
    [sedeId, matchId],
  );
  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;

  const [activeTab, setActiveTab] = useState<DetailTab>('eventos');
  const [editModalVisible, setEditModalVisible] = useState(false);

  const [localScore, setLocalScore] = useState<number>(baseMatch?.golesLocal ?? 0);
  const [awayScore, setAwayScore] = useState<number>(baseMatch?.golesVisitante ?? 0);
  const [matchStatus, setMatchStatus] = useState<MatchStatus>(
    baseMatch?.estado ?? 'programado',
  );

  useEffect(() => {
    setLocalScore(baseMatch?.golesLocal ?? 0);
    setAwayScore(baseMatch?.golesVisitante ?? 0);
    setMatchStatus(baseMatch?.estado ?? 'programado');
  }, [baseMatch]);

  if (!baseMatch) {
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
          <Ionicons name="calendar-outline" size={56} color={colors.text.disabled} />
          <Text style={styles.emptyTitle}>Partido no encontrado</Text>
          <Text style={styles.emptyText}>
            No se pudieron cargar los datos de este encuentro.
          </Text>
        </View>
        <BottomNav sedeId={sedeId} active="partidos" />
      </View>
    );
  }

  const canEdit = hasPermission('edit_match');
  const isLive = matchStatus === 'en_vivo';
  const showScore = matchStatus !== 'programado';

  const localTextColor = getContrastTextColor(baseMatch.local.color);
  const awayTextColor = getContrastTextColor(baseMatch.visitante.color);

  const openTeam = (teamId: string) => {
    router.push(`/(app)/sedes/${sedeId}/equipos/${teamId}` as Href);
  };

  const openPlayer = (playerId: string) => {
    router.push(`/(app)/sedes/${sedeId}/equipos/jugadores/${playerId}` as Href);
  };

  const renderEventRow = (ev: MatchEvent, index: number) => {
    const isLocal = ev.side === 'local';
    const teamColor = isLocal ? baseMatch.local.color : baseMatch.visitante.color;
    const iconName: keyof typeof Ionicons.glyphMap =
      ev.tipo === 'gol' ? 'football' : 'card';
    const iconColor =
      ev.tipo === 'gol'
        ? colors.primary
        : ev.tipo === 'amarilla'
        ? colors.status.warning
        : colors.status.error;
    const eventLabel =
      ev.tipo === 'gol' ? 'Gol' : ev.tipo === 'amarilla' ? 'Amarilla' : 'Roja';

    return (
      <StaggerFadeIn key={ev.id} index={index}>
        <JuicePressable
          style={styles.eventRow}
          onPress={() => openPlayer(ev.playerId)}
        >
          <View style={styles.minuteBadge}>
            <Text style={styles.minuteText}>{ev.minuto}&apos;</Text>
          </View>

          <View style={[styles.eventTeamBar, { backgroundColor: teamColor }]} />

          <Ionicons name={iconName} size={18} color={iconColor} />

          <View style={styles.eventBody}>
            <Text style={styles.eventPlayer} numberOfLines={1}>
              #{ev.playerNumber} {ev.playerName}
            </Text>
            <Text style={styles.eventMeta}>
              {eventLabel} · {isLocal ? baseMatch.local.siglas : baseMatch.visitante.siglas}
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={16} color={colors.text.disabled} />
        </JuicePressable>
      </StaggerFadeIn>
    );
  };

  const renderLineupSection = (
    title: string,
    teamColor: string,
    players: LeaguePlayer[],
  ) => {
    const starters = players.slice(0, 7);
    const badgeTextColor = getContrastTextColor(teamColor);

    return (
      <View style={styles.lineupBlock}>
        <View style={[styles.lineupHeader, { borderLeftColor: teamColor }]}>
          <Text style={styles.lineupTitle}>{title}</Text>
          <Text style={styles.lineupCount}>{starters.length} titulares</Text>
        </View>

        {starters.map((player) => (
          <JuicePressable
            key={player.id}
            style={styles.lineupRow}
            onPress={() => openPlayer(player.id)}
          >
            <View style={[styles.dorsalChip, { backgroundColor: teamColor }]}>
              <Text style={[styles.dorsalChipText, { color: badgeTextColor }]}>
                {player.numero}
              </Text>
            </View>
            <Text style={styles.lineupName} numberOfLines={1}>
              {player.nombre}
            </Text>
            <View style={styles.posBadge}>
              <Text style={styles.posBadgeText}>{player.posicion}</Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color={colors.text.disabled} />
          </JuicePressable>
        ))}
      </View>
    );
  };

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
              {sedeName} · {baseMatch.division} · J{baseMatch.jornada}
            </Text>
          </View>
        </View>

        {/* Marcador Hero */}
        <View style={[styles.heroCard, isLive && styles.heroCardLive]}>
          <View style={styles.heroStatusRow}>
            {matchStatus === 'en_vivo' ? (
              <View style={[styles.statusPill, { backgroundColor: colors.status.error }]}>
                <LivePulseDot color="#FFFFFF" size={6} />
                <Text style={[styles.statusPillText, { color: colors.text.onPrimary }]}>
                  EN VIVO · {baseMatch.minutoActual ?? 1}&apos;
                </Text>
              </View>
            ) : matchStatus === 'finalizado' ? (
              <View style={[styles.statusPill, styles.statusPillNeutral]}>
                <Text style={[styles.statusPillText, { color: colors.text.secondary }]}>
                  FINALIZADO
                </Text>
              </View>
            ) : (
              <View style={[styles.statusPill, { backgroundColor: colors.primary }]}>
                <Text
                  style={[
                    styles.statusPillText,
                    { color: getContrastTextColor(colors.primary) },
                  ]}
                >
                  PROGRAMADO · {baseMatch.fecha} · {baseMatch.hora}
                </Text>
              </View>
            )}

            {canEdit ? (
              <TouchableOpacity
                style={styles.editActaButton}
                onPress={() => setEditModalVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="pencil" size={13} color={colors.primary} />
                <Text style={styles.editActaText}>Editar acta</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.scoreboardRow}>
            <JuicePressable
              style={styles.heroTeamCol}
              onPress={() => openTeam(baseMatch.local.id)}
            >
              <View style={[styles.heroBadge, { backgroundColor: baseMatch.local.color }]}>
                <Text style={[styles.heroBadgeText, { color: localTextColor }]}>
                  {baseMatch.local.siglas}
                </Text>
              </View>
              <Text style={styles.heroTeamName} numberOfLines={2}>
                {baseMatch.local.nombre}
              </Text>
              <Text style={styles.heroTeamSide}>Local</Text>
            </JuicePressable>

            <View style={styles.heroScoreBox}>
              {showScore ? (
                <ScorePopText
                  value={`${localScore} - ${awayScore}`}
                  style={[styles.heroScore, isLive && { color: colors.status.error }]}
                />
              ) : (
                <Text style={styles.heroVs}>VS</Text>
              )}
            </View>

            <JuicePressable
              style={styles.heroTeamCol}
              onPress={() => openTeam(baseMatch.visitante.id)}
            >
              <View
                style={[styles.heroBadge, { backgroundColor: baseMatch.visitante.color }]}
              >
                <Text style={[styles.heroBadgeText, { color: awayTextColor }]}>
                  {baseMatch.visitante.siglas}
                </Text>
              </View>
              <Text style={styles.heroTeamName} numberOfLines={2}>
                {baseMatch.visitante.nombre}
              </Text>
              <Text style={styles.heroTeamSide}>Visitante</Text>
            </JuicePressable>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoCell}>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
              <Text style={styles.infoText} numberOfLines={1}>
                {baseMatch.campo}
              </Text>
            </View>
            <View style={styles.infoCell}>
              <Ionicons name="person-outline" size={14} color={colors.primary} />
              <Text style={styles.infoText} numberOfLines={1}>
                Árb: {baseMatch.arbitro}
              </Text>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'eventos' && styles.tabButtonActive]}
            onPress={() => {
              selection();
              setActiveTab('eventos');
            }}
          >
            <Text
              style={[styles.tabText, activeTab === 'eventos' && styles.tabTextActive]}
            >
              Eventos ({baseMatch.eventos.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'alineaciones' && styles.tabButtonActive,
            ]}
            onPress={() => {
              selection();
              setActiveTab('alineaciones');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'alineaciones' && styles.tabTextActive,
              ]}
            >
              Alineaciones (F7)
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'eventos' ? (
          baseMatch.eventos.length > 0 ? (
            <View style={styles.eventsList}>
              {baseMatch.eventos.map((ev, index) => renderEventRow(ev, index))}
            </View>
          ) : (
            <View style={styles.emptyEventsBox}>
              <Ionicons name="time-outline" size={32} color={colors.text.disabled} />
              <Text style={styles.emptyEventsTitle}>Sin eventos registrados</Text>
              <Text style={styles.emptyEventsText}>
                {matchStatus === 'programado'
                  ? `El partido comienza el ${baseMatch.fecha} a las ${baseMatch.hora}.`
                  : 'No ha habido goles ni tarjetas en este encuentro.'}
              </Text>
            </View>
          )
        ) : (
          <View style={styles.lineupsContainer}>
            {renderLineupSection(
              baseMatch.local.nombre,
              baseMatch.local.color,
              baseMatch.local.jugadores,
            )}
            {renderLineupSection(
              baseMatch.visitante.nombre,
              baseMatch.visitante.color,
              baseMatch.visitante.jugadores,
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal de edición de acta (Árbitro / Admin) */}
      <GenericModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        title="Editar Acta"
        icon="clipboard-outline"
      >
        <Text style={styles.modalLabel}>Estado del partido</Text>
        <View style={styles.statusChoices}>
          {STATUS_OPTIONS.map((opt) => {
            const active = matchStatus === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.statusChoice, active && styles.statusChoiceActive]}
                onPress={() => setMatchStatus(opt.id)}
              >
                <Text
                  style={[
                    styles.statusChoiceText,
                    active && styles.statusChoiceTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.modalLabel, { marginTop: 14 }]}>Marcador</Text>
        <View style={styles.scoreEditorRow}>
          <View style={styles.scoreEditorTeam}>
            <Text style={styles.scoreEditorName} numberOfLines={1}>
              {baseMatch.local.siglas}
            </Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => {
                  medium();
                  setLocalScore((s) => Math.max(0, s - 1));
                }}
              >
                <Ionicons name="remove" size={18} color={colors.text.primary} />
              </TouchableOpacity>
              <ScorePopText value={localScore} style={styles.stepperVal} />
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => {
                  medium();
                  setLocalScore((s) => s + 1);
                }}
              >
                <Ionicons name="add" size={18} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.scoreEditorDash}>-</Text>

          <View style={styles.scoreEditorTeam}>
            <Text style={styles.scoreEditorName} numberOfLines={1}>
              {baseMatch.visitante.siglas}
            </Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => {
                  medium();
                  setAwayScore((s) => Math.max(0, s - 1));
                }}
              >
                <Ionicons name="remove" size={18} color={colors.text.primary} />
              </TouchableOpacity>
              <ScorePopText value={awayScore} style={styles.stepperVal} />
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => {
                  medium();
                  setAwayScore((s) => s + 1);
                }}
              >
                <Ionicons name="add" size={18} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <JuicePressable
          style={styles.saveActaButton}
          onPress={() => {
            success();
            setEditModalVisible(false);
          }}
        >
          <Text style={styles.saveActaText}>Guardar cambios</Text>
        </JuicePressable>
      </GenericModal>

      <BottomNav sedeId={sedeId} active="partidos" />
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
      gap: 10,
    },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    sedePill: {
      flexShrink: 1,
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
      backgroundColor: colors.background.secondary,
      borderTopWidth: 4,
      borderTopColor: colors.primary,
      padding: 14,
      gap: 14,
    },
    heroCardLive: {
      borderTopColor: colors.status.error,
    },
    heroStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    statusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    statusPillNeutral: {
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#FFFFFF',
    },
    statusPillText: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    editActaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    editActaText: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      textTransform: 'uppercase',
      color: colors.primary,
    },
    scoreboardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    heroTeamCol: {
      flex: 1,
      alignItems: 'center',
      gap: 6,
    },
    heroBadge: {
      width: 56,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroBadgeText: {
      fontFamily: Fonts.display,
      fontSize: 22,
      letterSpacing: 0.5,
    },
    heroTeamName: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.primary,
      textAlign: 'center',
    },
    heroTeamSide: {
      fontSize: 11,
      color: colors.text.secondary,
      textTransform: 'uppercase',
      fontWeight: '700',
    },
    heroScoreBox: {
      minWidth: 84,
      paddingVertical: 10,
      paddingHorizontal: 10,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroScore: {
      fontFamily: Fonts.display,
      fontSize: 34,
      lineHeight: 36,
      color: colors.text.primary,
    },
    heroVs: {
      fontFamily: Fonts.display,
      fontSize: 24,
      color: colors.text.secondary,
    },
    infoGrid: {
      flexDirection: 'row',
      gap: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    infoCell: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    infoText: {
      flex: 1,
      fontSize: 12,
      color: colors.text.secondary,
      fontWeight: '600',
    },
    tabsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    tabButton: {
      flex: 1,
      paddingVertical: 11,
      alignItems: 'center',
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tabButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tabText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    tabTextActive: {
      color: getContrastTextColor(colors.primary),
    },
    eventsList: {
      gap: 8,
    },
    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      backgroundColor: colors.background.secondary,
    },
    minuteBadge: {
      width: 40,
      paddingVertical: 4,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    minuteText: {
      fontFamily: Fonts.display,
      fontSize: 16,
      color: colors.text.primary,
    },
    eventTeamBar: {
      width: 4,
      height: 28,
    },
    eventBody: {
      flex: 1,
      gap: 2,
    },
    eventPlayer: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    eventMeta: {
      fontSize: 12,
      color: colors.text.secondary,
    },
    emptyEventsBox: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
      backgroundColor: colors.background.secondary,
      gap: 8,
    },
    emptyEventsTitle: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    emptyEventsText: {
      fontSize: 13,
      color: colors.text.secondary,
      textAlign: 'center',
    },
    lineupsContainer: {
      gap: 14,
    },
    lineupBlock: {
      gap: 6,
    },
    lineupHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingLeft: 10,
      paddingVertical: 4,
      borderLeftWidth: 4,
    },
    lineupTitle: {
      fontFamily: Fonts.heading,
      fontSize: 17,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    lineupCount: {
      fontSize: 12,
      color: colors.text.secondary,
      fontWeight: '600',
    },
    lineupRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 9,
      paddingHorizontal: 10,
      backgroundColor: colors.background.secondary,
    },
    dorsalChip: {
      width: 30,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dorsalChipText: {
      fontFamily: Fonts.display,
      fontSize: 16,
    },
    lineupName: {
      flex: 1,
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    posBadge: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    posBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.text.secondary,
    },
    modalLabel: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.text.secondary,
      marginBottom: 8,
    },
    statusChoices: {
      flexDirection: 'row',
      gap: 8,
    },
    statusChoice: {
      flex: 1,
      paddingVertical: 9,
      alignItems: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statusChoiceActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    statusChoiceText: {
      fontFamily: Fonts.heading,
      fontSize: 12,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    statusChoiceTextActive: {
      color: getContrastTextColor(colors.primary),
    },
    scoreEditorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    scoreEditorTeam: {
      flex: 1,
      alignItems: 'center',
      gap: 6,
    },
    scoreEditorName: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    stepperRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    stepperBtn: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stepperVal: {
      fontFamily: Fonts.display,
      fontSize: 26,
      color: colors.text.primary,
      minWidth: 24,
      textAlign: 'center',
    },
    scoreEditorDash: {
      fontFamily: Fonts.display,
      fontSize: 26,
      color: colors.text.secondary,
      marginTop: 18,
    },
    saveActaButton: {
      marginTop: 18,
      backgroundColor: colors.primary,
      paddingVertical: 13,
      alignItems: 'center',
    },
    saveActaText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      color: getContrastTextColor(colors.primary),
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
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
