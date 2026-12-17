import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '../providers/ThemeProvider';

interface LigaLogoProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
  borderWidth?: number;
}

/**
 * Logo SVG de Liga A+7 que adopta automáticamente el color principal del tema activo.
 */
export function LigaLogo({ size = 96, style, borderWidth = 5 }: LigaLogoProps) {
  const { colors } = useTheme();
  const primary = colors.primary;
  const bg = colors.background.primary;

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor: bg,
          backgroundColor: bg,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      accessibilityLabel="Logo Liga A+7"
      accessibilityRole="image"
    >
      <Svg width="100%" height="100%" viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={98} fill={bg} />

        {/* Doble anillo concéntrico con apertura en el lateral derecho */}
        <Path
          d="M 185.4 109.0 A 86 86 0 1 1 184.5 83.6"
          fill="none"
          stroke={primary}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <Path
          d="M 176.4 108.0 A 77 77 0 1 1 175.6 85.3"
          fill="none"
          stroke={primary}
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        {/* Letra A inclinada con hueco triangular */}
        <Path
          d="M 92 44 L 112 44 L 116 134 L 97 134 L 97 115 L 72 115 L 61 134 L 40 134 Z M 97 68 L 78 99 L 97 99 Z"
          fill={primary}
          fillRule="evenodd"
        />

        {/* Signo + */}
        <Rect x={127} y={91} width={9} height={30} rx={1} fill={primary} />
        <Rect x={116.5} y={101.5} width={30} height={9} rx={1} fill={primary} />

        {/* Número 7 */}
        <Path
          d="M 148 80 L 176 80 L 176 90 L 157 130 L 146 130 L 164 90 L 148 90 Z"
          fill={primary}
        />
      </Svg>
    </View>
  );
}
