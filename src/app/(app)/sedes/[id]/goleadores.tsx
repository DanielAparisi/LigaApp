import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../components/BottomNav';
import { AppColors } from '../../../../constants/colors';
import { Fonts } from '../../../../constants/fonts';
import {
  getPichichisBySede,
  getZamorasBySede,
  PichichiEntry,
  SEDE_DIVISIONS,
  SEDE_NAMES,
  ZamoraEntry,
} from '../../../../constants/leagueData';
import { useTheme } from '../../../../providers/ThemeProvider';

type TrophyMode = 'pichichi' | 'zamora';
const ALL_DIVISIONS = 'Todas';

export default function LogrosScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sedeId = id ?? '1';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;
  const divisionTabs = useMemo(
    () => [ALL_DIVISIONS, ...(SEDE_DIVISIONS[sedeId] ?? ['1ª División', '2ª División'])],
    [sedeId],
  );

  const [mode, setMode] = useState<TrophyMode>('pichichi');
  const [selectedDivision, setSelectedDivision] = useState<string>(ALL_DIVISIONS);

  const pichichis = useMemo(
    () => getPichichisBySede(sedeId, selectedDivision),
    [sedeId, selectedDivision],
  );

  const zamoras = useMemo(
    () => getZamorasBySede(sedeId, selectedDivision),
    [sedeId, selectedDivision],
  );

  const openPlayer = (playerId: string) => {
    router.push(`/(app)/sedes/${sedeId}/equipos/jugadores/${playerId}` as Href);
  };

  const renderPichichiRow = ({ item, index }: { item: PichichiEntry; index: number }) => {
    const position = index + 1;
    const isLeader = position === 1;
    const primaryText = isLeader ? colors.text.onPrimary : colors.text.primary;
    const secondaryText = isLeader ? colors.text.onPrimary : colors.text.secondary;

    return (
      <TouchableOpacity
        style={[
          styles.row,
          position % 2 === 1 && styles.rowAlternate,
          isLeader && styles.rowLeader,
        ]}
        onPress={() => openPlayer(item.player.id)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Ver ficha de ${item.player.nombre}`}
      >
        <Text style={[styles.position, { color: primaryText }]}>{position}</Text>

        <View
          style={[
            styles.teamBadge,
            { backgroundColor: isLeader ? colors.background.primary : item.team.color },
          ]}
        >
          <Text
            style={[
              styles.teamBadgeText,
              { color: isLeader ? colors.primary : '#FFFFFF' },
            ]}
          >
            {item.team.siglas}
          </Text>
        </View>

        <View style={styles.playerInfo}>
          <Text style={[styles.playerName, { color: primaryText }]} numberOfLines={1}>
            {item.player.nombre}
          </Text>
          <Text style={[styles.teamMeta, { color: secondaryText }]} numberOfLines={1}>
            {item.team.nombre} · {item.team.division}
          </Text>
        </View>

        <Text style={[styles.statCol, { color: secondaryText }]}>{item.partidos}</Text>
        <Text style={[styles.statColWide, { color: secondaryText }]}>{item.promedio}</Text>
        <Text style={[styles.mainValue, { color: primaryText }]}>{item.goles}</Text>
      </TouchableOpacity>
    );
  };

  const renderZamoraRow = ({ item, index }: { item: ZamoraEntry; index: number }) => {
    const position = index + 1;
    const isLeader = position === 1;
    const primaryText = isLeader ? colors.text.onPrimary : colors.text.primary;
    const secondaryText = isLeader ? colors.text.onPrimary : colors.text.secondary;

    return (
      <TouchableOpacity
        style={[
          styles.row,
          position % 2 === 1 && styles.rowAlternate,
          isLeader && styles.rowLeader,
        ]}
        onPress={() => openPlayer(item.player.id)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Ver ficha de ${item.player.nombre}`}
      >
        <Text style={[styles.position, { color: primaryText }]}>{position}</Text>

        <View
          style={[
            styles.teamBadge,
            { backgroundColor: isLeader ? colors.background.primary : item.team.color },
          ]}
        >
          <Text
            style={[
              styles.teamBadgeText,
              { color: isLeader ? colors.primary : '#FFFFFF' },
            ]}
          >
            {item.team.siglas}
          </Text>
        </View>

        <View style={styles.playerInfo}>
          <Text style={[styles.playerName, { color: primaryText }]} numberOfLines={1}>
            {item.player.nombre}
          </Text>
          <Text style={[styles.teamMeta, { color: secondaryText }]} numberOfLines={1}>
            {item.team.nombre} · {item.porteriasCero} P.0
          </Text>
        </View>

        <Text style={[styles.statCol, { color: secondaryText }]}>{item.partidos}</Text>
        <Text style={[styles.statCol, { color: secondaryText }]}>{item.golesEnContra}</Text>
        <Text style={[styles.mainValueWide, { color: primaryText }]}>
          {item.coeficienteLabel}
        </Text>
      </TouchableOpacity>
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
            <Text style={styles.sedePillText}>Sede {sedeName}</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Log<Text style={styles.titleAccent}>ros</Text>
        </Text>

        <View style={styles.modeRow}>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'pichichi' && styles.modeTabActive]}
            onPress={() => setMode('pichichi')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="football"
              size={18}
              color={mode === 'pichichi' ? colors.text.onPrimary : colors.text.secondary}
            />
            <Text
              style={[
                styles.modeTabText,
                mode === 'pichichi' && styles.modeTabTextActive,
              ]}
            >
              Pichichis
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, mode === 'zamora' && styles.modeTabActive]}
            onPress={() => setMode('zamora')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="shield-checkmark"
              size={18}
              color={mode === 'zamora' ? colors.text.onPrimary : colors.text.secondary}
            />
            <Text
              style={[styles.modeTabText, mode === 'zamora' && styles.modeTabTextActive]}
            >
              Zamoras
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.divisionRow}
        >
          {divisionTabs.map((division) => {
            const active = division === selectedDivision;
            return (
              <TouchableOpacity
                key={division}
                style={[styles.divisionTab, active && styles.divisionTabActive]}
                onPress={() => setSelectedDivision(division)}
              >
                <Text style={[styles.divisionText, active && styles.divisionTextActive]}>
                  {division}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.tableHead}>
        <Text style={[styles.headCell, styles.position]}>#</Text>
        <Text style={[styles.headCell, styles.playerHead]}>
          {mode === 'pichichi' ? 'Jugador' : 'Portero'}
        </Text>
        <Text style={[styles.headCell, styles.statCol]}>PJ</Text>
        <Text
          style={[
            styles.headCell,
            mode === 'pichichi' ? styles.statColWide : styles.statCol,
          ]}
        >
          {mode === 'pichichi' ? 'G/P' : 'GC'}
        </Text>
        <Text
          style={[
            styles.headCell,
            mode === 'pichichi' ? styles.mainValue : styles.mainValueWide,
          ]}
        >
          {mode === 'pichichi' ? 'GOL' : 'COEF'}
        </Text>
      </View>

      {mode === 'pichichi' ? (
        <FlatList
          data={pichichis}
          renderItem={renderPichichiRow}
          keyExtractor={(item) => item.player.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="football-outline" size={44} color={colors.text.disabled} />
              <Text style={styles.emptyText}>No hay goleadores registrados.</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={zamoras}
          renderItem={renderZamoraRow}
          keyExtractor={(item) => item.player.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="shield-outline"
                size={44}
                color={colors.text.disabled}
              />
              <Text style={styles.emptyText}>No hay porteros registrados.</Text>
            </View>
          }
        />
      )}

      <BottomNav sedeId={sedeId} active="logros" />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    header: { paddingHorizontal: 18, paddingBottom: 12, gap: 10 },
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
      fontSize: 56,
      lineHeight: 56,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    titleAccent: { color: colors.primary },
    modeRow: { flexDirection: 'row', gap: 10 },
    modeTab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 10,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modeTabActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    modeTabText: {
      fontFamily: Fonts.heading,
      fontSize: 16,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    modeTabTextActive: { color: colors.text.onPrimary },
    divisionRow: { gap: 8, paddingVertical: 2 },
    divisionTab: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    divisionTabActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    divisionText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    divisionTextActive: { color: colors.text.onPrimary },
    tableHead: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 8,
      borderBottomWidth: 2,
      borderBottomColor: colors.primary,
      gap: 8,
    },
    headCell: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    playerHead: { flex: 1 },
    listContent: { paddingHorizontal: 18, paddingBottom: 24 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 8,
      gap: 8,
    },
    rowAlternate: { backgroundColor: colors.background.secondary },
    rowLeader: { backgroundColor: colors.primary },
    position: {
      width: 26,
      fontFamily: Fonts.display,
      fontSize: 18,
      textAlign: 'center',
    },
    teamBadge: {
      width: 30,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    teamBadgeText: {
      fontFamily: Fonts.display,
      fontSize: 13,
    },
    playerInfo: { flex: 1, gap: 1 },
    playerName: {
      fontFamily: Fonts.heading,
      fontSize: 16,
      textTransform: 'uppercase',
    },
    teamMeta: { fontSize: 11 },
    statCol: { width: 30, textAlign: 'center', fontSize: 13, fontWeight: '600' },
    statColWide: { width: 42, textAlign: 'center', fontSize: 13, fontWeight: '600' },
    mainValue: {
      width: 38,
      textAlign: 'right',
      fontFamily: Fonts.display,
      fontSize: 20,
    },
    mainValueWide: {
      width: 46,
      textAlign: 'right',
      fontFamily: Fonts.display,
      fontSize: 18,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
      gap: 10,
    },
    emptyText: { fontSize: 14, color: colors.text.secondary },
  });
