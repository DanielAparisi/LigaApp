import React, { ReactNode, useEffect } from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useHaptic } from '../hooks/useHaptic';

const SPRING_CONFIG = {
  damping: 16,
  stiffness: 280,
  mass: 0.7,
};

interface JuicePressableProps extends Omit<PressableProps, 'style'> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleDown?: number;
  haptic?: 'light' | 'medium' | 'selection' | 'none';
}

/**
 * Botón/tarjeta con rebote elástico al pulsar y respuesta háptica opcional.
 */
export function JuicePressable({
  children,
  style,
  scaleDown = 0.965,
  haptic = 'light',
  onPressIn,
  onPressOut,
  ...rest
}: JuicePressableProps) {
  const scale = useSharedValue(1);
  const { light, medium, selection } = useHaptic();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const triggerHaptic = () => {
    if (haptic === 'light') light();
    else if (haptic === 'medium') medium();
    else if (haptic === 'selection') selection();
  };

  return (
    <Pressable
      onPressIn={(e) => {
        scale.value = withSpring(scaleDown, SPRING_CONFIG);
        triggerHaptic();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, SPRING_CONFIG);
        onPressOut?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

interface LivePulseDotProps {
  color?: string;
  size?: number;
}

/**
 * Indicador pulsante estilo retransmisión deportiva para partidos en directo.
 */
export function LivePulseDot({ color = '#FFFFFF', size = 7 }: LivePulseDotProps) {
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.8);

  useEffect(() => {
    ringScale.value = withRepeat(
      withTiming(2.2, { duration: 1100, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    ringOpacity.value = withRepeat(
      withTiming(0, { duration: 1100, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
  }, [ringScale, ringOpacity]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View
      style={{
        width: size * 2,
        height: size * 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          ringStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

interface StaggerFadeInProps {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Entrada escalonada con muelle suave para listas de partidos, jugadores o estadísticas.
 */
export function StaggerFadeIn({ children, index = 0, style }: StaggerFadeInProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(14);

  useEffect(() => {
    const delay = Math.min(index, 8) * 45;
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }),
    );
    translateY.value = withDelay(delay, withSpring(0, SPRING_CONFIG));
  }, [index, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

interface ScorePopTextProps {
  value: string | number;
  style?: StyleProp<TextStyle>;
}

/**
 * Texto de marcador que hace un efecto pop al cambiar de valor.
 */
export function ScorePopText({ value, style }: ScorePopTextProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(
      withSpring(1.24, { damping: 10, stiffness: 360 }),
      withSpring(1, SPRING_CONFIG),
    );
  }, [value, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.Text style={[style, animatedStyle]}>{value}</Animated.Text>;
}
