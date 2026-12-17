import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../components/BottomNav';
import { AppColors } from '../../../../constants/colors';
import { Fonts } from '../../../../constants/fonts';
import { useTheme } from '../../../../providers/ThemeProvider';

interface Standing {
  id: string;
  team: string;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
}

const SEDE_NAMES: Record<string, string> = {
  '1': 'Guadalajara',
  '2': 'El Casar',
};

const SEDE_DIVISIONS: Record<string, string[]> = {
  '1': ['1ª División', '2ª División', '3ª División', '4ª División'],
  '2': ['1ª División', '2ª División'],
};

const TEAM_NAMES_BY_DIVISION: Record<string, string[]> = {
  '1ª División': [
    'Atlético Barrio',
    'Rayo Alcarria',
    'Deportivo Centro',
    'Real F7',
    'Unión Norte',
    'Sporting Sur',
    'CD Henares',
    'Juventud FC',
    'Los Leones',
    'Villa FC',
  ],
  '2ª División': [
    'Inter Barrio',
    'Furia Roja',
    'Titanes F7',
    'Academia Sur',
    'Estrella CF',
    'Celtas FC',
    'Halcones',
    'Dragones F7',
  ],
  '3ª División': [
    'Lobos FC',
    'San José F7',
    'Victoria CF',
    'Cometa F7',
    'Huracán',
    'Alba CF',
    'Rangers',
    'Olímpico',
  ],
  '4ª División': [
    'Cantera FC',
    'Promesas F7',
    'Barrio Alto',
    'Atlético Sur',
    'Guerreros',
    'Nuevo F7',
  ],
};

function buildStandings(division: string): Standing[] {
  const names = TEAM_NAMES_BY_DIVISION[division] ?? TEAM_NAMES_BY_DIVISION['1ª División'];
  const total = names.length;
  return names.map((team, index) => {
    const played = 10;
    const won = Math.max(1, Math.min(9, total - index - 1));
    const drawn = index % 3 === 1 ? 2 : 1;
    const lost = Math.max(0, played - won - drawn);
    const gf = won * 3 + drawn + (total - index);
    const ga = lost * 2 + index + 4;
    return {
      id: `${division}-${index + 1}`,
      team,
      won,
      drawn,
      lost,
      gf,
      ga,
    };
  });
}

const PLAYOFF_POSITIONS = 4;
const BOTTOM_ZONE_SIZE = 2;
const POINTS_PER_WIN = 3;

export default function ClasificacionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const sedeName = SEDE_NAMES[id] ?? `Sede ${id}`;
  const divisions = SEDE_DIVISIONS[id] ?? ['1ª División', '2ª División'];
  const [selectedDivision, setSelectedDivision] = useState(divisions[0]);

  const standings = useMemo(() => {
    const rows = buildStandings(selectedDivision);
    return [...rows].sort((a, b) => {
      const ptsDiff =
        b.won * POINTS_PER_WIN + b.drawn - (a.won * POINTS_PER_WIN + a.drawn);
      if (ptsDiff !== 0) return ptsDiff;
      return b.gf - b.ga - (a.gf - a.ga);
    });
  }, [selectedDivision]);

  const renderRow = ({ item, index }: { item: Standing; index: number }) => {
    const position = index + 1;
    const isLeader = position === 1;
    const color = isLeader ? colors.text.onPrimary : colors.text.primary;
    const secondaryColor = isLeader ? colors.text.onPrimary : colors.text.secondary;
    const isPlayoff = position <= PLAYOFF_POSITIONS;
    const isBottom = position > standings.length - BOTTOM_ZONE_SIZE;
    const played = item.won + item.drawn + item.lost;
    const dg = item.gf - item.ga;
    const points = item.won * POINTS_PER_WIN + item.drawn;

    return (
      <View
        style={[
          styles.row,
          position % 2 === 1 && styles.rowAlternate,
          isPlayoff && styles.rowPlayoff,
          isBottom && styles.rowBottom,
          isLeader && styles.rowLeader,
        ]}
      >
        <Text style={[styles.position, { color }]}>{position}</Text>
        <View style={styles.teamCell}>
          <View
            style={[
              styles.teamBadge,
              {
                backgroundColor: isLeader ? colors.background.primary : colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.teamBadgeText,
                { color: isLeader ? colors.primary : colors.text.onPrimary },
              ]}
            >
              {item.team.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.team, { color }]} numberOfLines={1}>
            {item.team}
          </Text>
        </View>
        {[played, item.won, item.drawn, item.lost].map((value, column) => (
          <Text key={column} style={[styles.stat, { color: secondaryColor }]}>
            {value}
          </Text>
        ))}
        <Text style={[styles.statDg, { color: secondaryColor }]}>
          {dg > 0 ? `+${dg}` : dg}
        </Text>
        <Text style={[styles.points, { color }]}>{points}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background.primary}
      />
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
          Clasi<Text style={styles.titleAccent}>ficación</Text>
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.divisionRow}
        >
          {divisions.map((div) => {
            const active = div === selectedDivision;
            return (
              <TouchableOpacity
                key={div}
                style={[styles.divisionTab, active && styles.divisionTabActive]}
                onPress={() => setSelectedDivision(div)}
              >
                <Text style={[styles.divisionText, active && styles.divisionTextActive]}>
                  {div}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.tableHead}>
        <Text style={[styles.headCell, styles.position]}>#</Text>
        <Text style={[styles.headCell, styles.teamHead]}>Equipo</Text>
        {['PJ', 'G', 'E', 'P'].map((label) => (
          <Text key={label} style={[styles.headCell, styles.stat]}>
            {label}
          </Text>
        ))}
        <Text style={[styles.headCell, styles.statDg]}>DG</Text>
        <Text style={[styles.headCell, styles.points]}>Pts</Text>
      </View>

      <FlatList
        data={standings}
        renderItem={renderRow}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View style={styles.legend}>
            <Text style={styles.note}>
              <Text style={styles.titleAccent}>■</Text> 1–{PLAYOFF_POSITIONS} Play-off
            </Text>
            <Text style={styles.note}>
              <Text style={styles.bottomMark}>■</Text> Últimos {BOTTOM_ZONE_SIZE} Descenso
            </Text>
            <Text style={styles.note}>· Datos demo</Text>
          </View>
        }
      />

      <BottomNav sedeId={id} active="tabla" />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background.primary },
    header: { paddingHorizontal: 18, paddingBottom: 12, gap: 10 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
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
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    sedePillText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 54,
      lineHeight: 54,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    titleAccent: { color: colors.primary },
    divisionRow: { gap: 8, paddingVertical: 2 },
    divisionTab: {
      paddingHorizontal: 14,
      paddingVertical: 8,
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
      fontSize: 15,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    divisionTextActive: { color: colors.text.onPrimary },
    bottomMark: { color: colors.status.error },
    note: { fontSize: 13, fontWeight: '600', color: colors.text.secondary },
    tableHead: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 10,
      paddingBottom: 6,
      borderLeftWidth: 6,
      borderLeftColor: 'transparent',
      borderBottomWidth: 3,
      borderBottomColor: colors.primary,
    },
    headCell: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      textTransform: 'uppercase',
      color: colors.text.secondary,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      marginHorizontal: 10,
      borderLeftWidth: 6,
      borderLeftColor: 'transparent',
      paddingRight: 4,
    },
    rowAlternate: { backgroundColor: colors.background.secondary },
    rowPlayoff: { borderLeftColor: colors.primary },
    rowBottom: { borderLeftColor: colors.status.error },
    rowLeader: { backgroundColor: colors.primary, borderLeftColor: colors.secondary },
    position: { width: 34, textAlign: 'center', fontFamily: Fonts.display, fontSize: 20 },
    teamHead: { flex: 1, textAlign: 'left', paddingLeft: 4 },
    teamCell: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 4 },
    teamBadge: {
      width: 24,
      height: 24,
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    teamBadgeText: { fontSize: 10, fontWeight: '800' },
    team: { flex: 1, textAlign: 'left', fontFamily: Fonts.display, fontSize: 17, textTransform: 'uppercase' },
    stat: { width: 26, textAlign: 'center', fontSize: 13, fontWeight: '600' },
    statDg: { width: 32, textAlign: 'center', fontSize: 13, fontWeight: '700' },
    points: { width: 38, textAlign: 'center', fontFamily: Fonts.display, fontSize: 20 },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, padding: 18 },
  });
