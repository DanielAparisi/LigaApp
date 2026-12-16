import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { Fonts } from '../constants/fonts';

export type NavTab = 'inicio' | 'tabla' | 'liga' | 'equipos' | 'partidos';

const TABS: { id: NavTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'inicio', label: 'Inicio', icon: 'home' },
  { id: 'tabla', label: 'Tabla', icon: 'trophy' },
  { id: 'liga', label: 'Liga', icon: 'football' },
  { id: 'equipos', label: 'Equipos', icon: 'shirt' },
  { id: 'partidos', label: 'Partidos', icon: 'calendar' },
];

export function BottomNav({ sedeId, active }: { sedeId: string; active: NavTab }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const routes: Record<NavTab, Href> = {
    inicio: '/(app)/sedes',
    tabla: `/(app)/sedes/${sedeId}/clasificacion` as Href,
    liga: `/(app)/sedes/${sedeId}` as Href,
    equipos: `/(app)/sedes/${sedeId}/equipos` as Href,
    partidos: `/(app)/sedes/${sedeId}/jornadas/partidos` as Href,
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        const color = isActive ? Colors.text.onPrimary : Colors.text.secondary;
        return (
          <Pressable
            key={tab.id}
            style={({ pressed }) => [styles.item, isActive && styles.itemActive, pressed && styles.pressed]}
            onPress={() => !isActive && router.push(routes[tab.id])}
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
    backgroundColor: Colors.background.bar,
    borderTopWidth: 4,
    borderTopColor: Colors.primary,
  },
  item: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  itemActive: { backgroundColor: Colors.primary, transform: [{ skewX: '-8deg' }] },
  pressed: { opacity: 0.7 },
  label: { fontFamily: Fonts.heading, fontSize: 14, textTransform: 'uppercase' },
});
