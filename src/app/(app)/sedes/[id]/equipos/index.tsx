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
import { AppColors, getContrastTextColor } from '../../../../../constants/colors';
import { Fonts } from '../../../../../constants/fonts';
import {
  getTeamsBySede,
  LeagueTeam,
  SEDE_DIVISIONS,
  SEDE_NAMES,
} from '../../../../../constants/leagueData';
import { useTheme } from '../../../../../providers/ThemeProvider';

const ALL_DIVISIONS = 'Todas';

export default function EquiposScreen() {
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

  const [selectedDivision, setSelectedDivision] = useState<string>(ALL_DIVISIONS);
  const [search, setSearch] = useState('');

  const allTeams = useMemo(() => getTeamsBySede(sedeId), [sedeId]);

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allTeams.filter((team) => {
      const matchesDivision =
        selectedDivision === ALL_DIVISIONS || team.division === selectedDivision;
      if (!matchesDivision) return false;
      if (!query) return true;
      return (
        team.nombre.toLowerCase().includes(query) ||
        team.capitan.toLowerCase().includes(query) ||
        team.division.toLowerCase().includes(query)
      );
    });
  }, [allTeams, selectedDivision, search]);

  const handleOpenTeam = (team: LeagueTeam) => {
    router.push(`/(app)/sedes/${sedeId}/equipos/${team.id}` as Href);
  };

  const renderTeamCard = ({ item }: { item: LeagueTeam }) => {
    const badgeTextColor = getContrastTextColor(item.color);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleOpenTeam(item)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Ver plantilla de ${item.nombre}`}
      >
        <View style={[styles.badgeBox, { backgroundColor: item.color }]}>
          <Text style={[styles.badgeText, { color: badgeTextColor }]}>{item.siglas}</Text>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.teamName} numberOfLines={1}>
            {item.nombre}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.teamDivision}>{item.division}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.teamMeta} numberOfLines={1}>
              {item.jugadores.length} jugadores
            </Text>
          </View>
          <Text style={styles.captainText} numberOfLines={1}>
            Cap. {item.capitan}
          </Text>
        </View>

        <View style={styles.rightCol}>
          <View style={styles.ptsPill}>
            <Text style={styles.ptsText}>{item.puntos} PTS</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.text.secondary} />
        </View>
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
            <Text style={styles.sedePillText}>
              Sede {sedeName} · {filteredTeams.length} equipos
            </Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Equi<Text style={styles.titleAccent}>pos</Text>
        </Text>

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

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar equipo o capitán..."
            placeholderTextColor={colors.text.disabled}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Limpiar búsqueda">
              <Ionicons name="close-circle" size={18} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filteredTeams}
        renderItem={renderTeamCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.centerState}>
            <Ionicons name="shirt-outline" size={48} color={colors.text.disabled} />
            <Text style={styles.stateText}>
              {search.trim()
                ? `No hay equipos que coincidan con "${search.trim()}".`
                : 'No hay equipos registrados en esta división.'}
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
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      height: 46,
      paddingHorizontal: 14,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    searchInput: { flex: 1, color: colors.text.primary, fontSize: 15 },
    listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 10 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    badgeBox: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: {
      fontFamily: Fonts.display,
      fontSize: 20,
      letterSpacing: 0.5,
    },
    cardBody: { flex: 1, gap: 2 },
    teamName: {
      fontFamily: Fonts.heading,
      fontSize: 20,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    teamDivision: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textTransform: 'uppercase',
    },
    metaDot: { color: colors.text.disabled, fontSize: 12 },
    teamMeta: { color: colors.text.secondary, fontSize: 13 },
    captainText: { color: colors.text.disabled, fontSize: 12 },
    rightCol: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    ptsPill: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ptsText: {
      fontFamily: Fonts.heading,
      fontSize: 13,
      color: colors.text.primary,
    },
    centerState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
      paddingHorizontal: 24,
      gap: 12,
    },
    stateText: {
      color: colors.text.secondary,
      fontSize: 15,
      textAlign: 'center',
    },
  });
