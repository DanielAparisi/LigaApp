import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '../constants/fonts';
import { useHaptic } from '../hooks/useHaptic';
import { useTheme } from '../providers/ThemeProvider';

export type NavTab = 'inicio' | 'tabla' | 'liga' | 'equipos' | 'partidos' | 'logros';

const TABS: { id: NavTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'inicio', label: 'Inicio', icon: 'home' },
  { id: 'tabla', label: 'Tabla', icon: 'trophy' },
  { id: 'liga', label: 'Liga', icon: 'football' },
  { id: 'equipos', label: 'Equipos', icon: 'shirt' },
  { id: 'partidos', label: 'Partidos', icon: 'calendar' },
  { id: 'logros', label: 'Logros', icon: 'medal' },
];

export function BottomNav({ sedeId, active }: { sedeId: string; active: NavTab }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { selection } = useHaptic();

  const routes: Record<NavTab, Href> = {
    inicio: '/(app)/sedes',
    tabla: `/(app)/sedes/${sedeId}/clasificacion` as Href,
    liga: `/(app)/sedes/${sedeId}` as Href,
    equipos: `/(app)/sedes/${sedeId}/equipos` as Href,
    partidos: `/(app)/sedes/${sedeId}/jornadas/partidos` as Href,
    logros: `/(app)/sedes/${sedeId}/goleadores` as Href,
  };

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(insets.bottom, 12),
          backgroundColor: colors.background.bar,
          borderTopColor: colors.primary,
        },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        const color = isActive ? colors.text.onPrimary : colors.text.secondary;
        return (
          <Pressable
            key={tab.id}
            style={({ pressed }) => [
              styles.item,
              isActive && [styles.itemActive, { backgroundColor: colors.primary }],
              pressed && styles.pressed,
            ]}
            onPress={() => {
              if (!isActive) {
                selection();
                router.push(routes[tab.id]);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Ionicons name={tab.icon} size={22} color={color} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: 4,
    paddingTop: 8,
    paddingHorizontal: 8,
    borderTopWidth: 4,
  },
  item: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  itemActive: { transform: [{ skewX: '-8deg' }] },
  pressed: { opacity: 0.7 },
  label: { fontFamily: Fonts.heading, fontSize: 12, textTransform: 'uppercase' },
});
