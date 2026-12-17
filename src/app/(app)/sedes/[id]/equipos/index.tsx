import { Ionicons } from '@expo/vector-icons';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../../../../../components/BottomNav';
import { Colors } from '../../../../../constants/colors';
import { Fonts } from '../../../../../constants/fonts';

interface DemoTeam {
  idTeam: string;
  strTeam: string;
  strBadge?: string | null;
  strTeamBadge?: string | null;
  strStadium?: string | null;
  intFormedYear?: string | null;
}

const DEMO_LEAGUES = [
  { id: '4335', label: 'La Liga' },
  { id: '4328', label: 'Premier' },
] as const;

export default function EquiposScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [leagueId, setLeagueId] = useState<string>(DEMO_LEAGUES[0].id);
  const [teams, setTeams] = useState<DemoTeam[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTeams = useCallback(async (selectedLeagueId: string, isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://www.thesportsdb.com/api/v1/json/3/lookup_all_teams.php?id=${selectedLeagueId}`
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      setTeams(Array.isArray(data?.teams) ? data.teams : []);
    } catch (err) {
      console.error('Error cargando equipos demo:', err);
      setError('No se pudieron cargar los equipos de prueba. Revisa tu conexión.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTeams(leagueId);
  }, [leagueId, fetchTeams]);

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return teams;
    return teams.filter(
      (team) =>
        team.strTeam.toLowerCase().includes(query) ||
        team.strStadium?.toLowerCase().includes(query)
    );
  }, [teams, search]);

  const handleOpenTeam = (team: DemoTeam) => {
    router.push(
      `/(app)/sedes/${id}/equipos/jugadores?equipoId=${team.idTeam}&equipoNombre=${encodeURIComponent(team.strTeam)}` as Href
    );
  };

  const renderTeamCard = ({ item }: { item: DemoTeam }) => {
    const badgeUri = item.strBadge || item.strTeamBadge;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleOpenTeam(item)}
        activeOpacity={0.8}
      >
        <View style={styles.badgeBox}>
          {badgeUri ? (
            <Image source={{ uri: badgeUri }} style={styles.badgeImage} resizeMode="contain" />
          ) : (
            <Ionicons name="shield-outline" size={28} color={Colors.primary} />
          )}
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.teamName} numberOfLines={1}>
            {item.strTeam}
          </Text>
          <Text style={styles.teamMeta} numberOfLines={1}>
            {item.strStadium || 'Estadio por confirmar'}
            {item.intFormedYear ? ` · ${item.intFormedYear}` : ''}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color={Colors.text.secondary} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background.primary} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text.onPrimary} />
          </TouchableOpacity>
          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO · TheSportsDB</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Equi<Text style={styles.titleAccent}>pos</Text>
        </Text>

        <View style={styles.leagueTabs}>
          {DEMO_LEAGUES.map((league) => {
            const active = league.id === leagueId;
            return (
              <TouchableOpacity
                key={league.id}
                style={[styles.leagueTab, active && styles.leagueTabActive]}
                onPress={() => setLeagueId(league.id)}
              >
                <Text style={[styles.leagueTabText, active && styles.leagueTabTextActive]}>
                  {league.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={Colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar equipo o estadio..."
            placeholderTextColor={Colors.text.disabled}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Limpiar búsqueda">
              <Ionicons name="close-circle" size={18} color={Colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.stateText}>Cargando equipos de prueba...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Ionicons name="cloud-offline-outline" size={48} color={Colors.primary} />
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchTeams(leagueId)}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredTeams}
          renderItem={renderTeamCard}
          keyExtractor={(item) => item.idTeam}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchTeams(leagueId, true);
              }}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Ionicons name="shirt-outline" size={48} color={Colors.text.disabled} />
              <Text style={styles.stateText}>No hay equipos que coincidan con &ldquo;{search}&rdquo;.</Text>
            </View>
          }
        />
      )}

      <BottomNav sedeId={id} active="equipos" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.primary },
  header: { paddingHorizontal: 18, paddingBottom: 12, gap: 10 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  demoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: Colors.background.secondary,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  demoBadgeText: {
    color: Colors.text.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 56,
    lineHeight: 56,
    textTransform: 'uppercase',
    color: Colors.text.primary,
  },
  titleAccent: { color: Colors.primary },
  leagueTabs: { flexDirection: 'row', gap: 10 },
  leagueTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  leagueTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  leagueTabText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    textTransform: 'uppercase',
    color: Colors.text.secondary,
  },
  leagueTabTextActive: { color: Colors.text.onPrimary },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: Colors.background.secondary,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15 },
  listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    backgroundColor: Colors.background.secondary,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  badgeBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background.primary,
    borderRadius: 8,
    padding: 4,
  },
  badgeImage: { width: '100%', height: '100%' },
  cardBody: { flex: 1, gap: 2 },
  teamName: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    textTransform: 'uppercase',
    color: Colors.text.primary,
  },
  teamMeta: { color: Colors.text.secondary, fontSize: 13 },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  stateText: { color: Colors.text.secondary, fontSize: 15, textAlign: 'center' },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
  },
  retryText: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    textTransform: 'uppercase',
    color: Colors.text.onPrimary,
  },
});
