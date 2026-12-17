import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../providers/ThemeProvider';

export interface FormMessageContent {
  type: 'error' | 'success' | 'info';
  text: string;
}

const ICONS = {
  error: 'alert-circle',
  success: 'checkmark-circle',
  info: 'information-circle',
} as const;

/** Aviso dentro del formulario. Se usa en lugar de Alert, que no se muestra en web. */
export function FormMessage({ type, text }: FormMessageContent) {
  const { colors } = useTheme();
  const color = colors.status[type];

  return (
    <View
      style={[styles.box, { borderColor: color, backgroundColor: colors.background.secondary }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Ionicons name={ICONS[type]} size={22} color={color} />
      <Text style={[styles.text, { color: colors.text.primary }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderWidth: 2,
  },
  text: { flex: 1, fontSize: 14, fontWeight: '600' },
});
