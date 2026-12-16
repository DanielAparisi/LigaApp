import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';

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
  const color = Colors.status[type];

  return (
    <View style={[styles.box, { borderColor: color }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name={ICONS[type]} size={22} color={color} />
      <Text style={styles.text}>{text}</Text>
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
    backgroundColor: Colors.background.secondary,
  },
  text: { flex: 1, color: Colors.text.primary, fontSize: 14, fontWeight: '600' },
});
