import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../providers/ThemeProvider';

/** Bloque de cabecera con el borde inferior en diagonal. */
export function DiagonalBlock({ height }: { height: number }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.block, { height, backgroundColor: colors.primary }]} pointerEvents="none">
      <View style={[styles.cut, { backgroundColor: colors.background.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  cut: {
    position: 'absolute',
    left: -40,
    right: -40,
    bottom: -60,
    height: 100,
    transform: [{ rotate: '-9deg' }],
  },
});
