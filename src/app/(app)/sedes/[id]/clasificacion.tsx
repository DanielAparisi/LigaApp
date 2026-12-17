/**
 * 🎯 PANTALLA DE CLASIFICACIÓN
 * 
 * RUTA: /(app)/sedes/[id]/clasificacion
 * OBJETIVO: Mostrar tabla de posiciones de la liga
 * 
 * QUÉ IMPLEMENTAR:
 * 1. useLocalSearchParams() para sedeId
 * 2. useClasificacion(sedeId) para obtener datos
 * 3. Tabla con:
 *    - Posición
 *    - Escudo del equipo
 *    - Nombre del equipo
 *    - Partidos jugados
 *    - Ganados/Empatados/Perdidos
 *    - Goles favor/contra
 *    - Diferencia de goles
 *    - Puntos
 * 4. Ordenamiento por puntos
 * 5. Colores para zona de promoción/descenso
 * 
 * COMPONENTES:
 * - FlatList o Table component
 * - Badge para posiciones especiales
 */

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
}

// Datos de ejemplo hasta que exista la consulta de clasificación.
const SAMPLE_STANDINGS: Standing[] = [
  [8, 1, 1], [7, 2, 1], [6, 2, 2], [6, 1, 3], [5, 1, 4],
  [4, 2, 4], [3, 3, 4], [3, 1, 6], [2, 1, 7], [1, 0, 9],
].map(([won, drawn, lost], index) => ({
  id: String(index + 1),
  team: `Equipo ${index + 1}`,
  won,
  drawn,
  lost,
}));

const PLAYOFF_POSITIONS = 4;
const BOTTOM_ZONE_SIZE = 2;
const POINTS_PER_WIN = 3;

export default function ClasificacionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const renderRow = ({ item, index }: { item: Standing; index: number }) => {
    const position = index + 1;
    const isLeader = position === 1;
    const color = isLeader ? colors.text.onPrimary : colors.text.primary;
    const isPlayoff = position <= PLAYOFF_POSITIONS;
    const isBottom = position > SAMPLE_STANDINGS.length - BOTTOM_ZONE_SIZE;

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
        <Text style={[styles.team, { color }]} numberOfLines={1}>{item.team}</Text>
        {[item.won + item.drawn + item.lost, item.won, item.drawn, item.lost].map((value, column) => (
          <Text key={column} style={[styles.stat, { color }]}>{value}</Text>
        ))}
        <Text style={[styles.points, { color }]}>{item.won * POINTS_PER_WIN + item.drawn}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.primary} />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Volver">
          <Ionicons name="arrow-back" size={24} color={colors.text.onPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Clasi<Text style={styles.titleAccent}>ficación</Text>
        </Text>
        <Text style={styles.note}>Datos de ejemplo</Text>
      </View>

      <View style={styles.tableHead}>
        <Text style={[styles.headCell, styles.position]}>#</Text>
        <Text style={[styles.headCell, styles.team]}>Equipo</Text>
        {['PJ', 'G', 'E', 'P'].map((label) => (
          <Text key={label} style={[styles.headCell, styles.stat]}>{label}</Text>
        ))}
        <Text style={[styles.headCell, styles.points]}>Pts</Text>
      </View>

      <FlatList
        data={SAMPLE_STANDINGS}
        renderItem={renderRow}
        keyExtractor={(item) => item.id}
        ListFooterComponent={
          <View style={styles.legend}>
            <Text style={styles.note}>
              <Text style={styles.titleAccent}>■</Text> 1–4 Play-off
            </Text>
            <Text style={styles.note}>
              <Text style={styles.bottomMark}>■</Text> 9–10 Zona baja
            </Text>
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
    header: { paddingHorizontal: 18, paddingBottom: 14, gap: 8 },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    title: { fontFamily: Fonts.display, fontSize: 56, textTransform: 'uppercase', color: colors.text.primary },
    titleAccent: { color: colors.primary },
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
    headCell: { fontFamily: Fonts.heading, fontSize: 15, textTransform: 'uppercase', color: colors.text.secondary },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 46,
      marginHorizontal: 10,
      borderLeftWidth: 6,
      borderLeftColor: 'transparent',
    },
    rowAlternate: { backgroundColor: colors.background.secondary },
    rowPlayoff: { borderLeftColor: colors.primary },
    rowBottom: { borderLeftColor: colors.status.error },
    rowLeader: { backgroundColor: colors.primary, borderLeftColor: colors.secondary },
    position: { width: 40, textAlign: 'center', fontFamily: Fonts.display, fontSize: 22 },
    team: { flex: 1, textAlign: 'left', fontFamily: Fonts.display, fontSize: 19, textTransform: 'uppercase' },
    stat: { width: 30, textAlign: 'center', fontSize: 14, fontWeight: '600' },
    points: { width: 42, textAlign: 'center', fontFamily: Fonts.display, fontSize: 22 },
    legend: { flexDirection: 'row', gap: 20, padding: 18 },
  });
