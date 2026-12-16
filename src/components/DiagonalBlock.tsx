import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../constants/colors';

/** Bloque naranja de cabecera con el borde inferior en diagonal. */
export function DiagonalBlock({ height }: { height: number }) {
  return (
    <View style={[styles.block, { height }]} pointerEvents="none">
      <View style={styles.cut} />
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
    backgroundColor: Colors.primary,
  },
  cut: {
    position: 'absolute',
    left: -40,
    right: -40,
    bottom: -60,
    height: 100,
    backgroundColor: Colors.background.primary,
    transform: [{ rotate: '-9deg' }],
  },
});
