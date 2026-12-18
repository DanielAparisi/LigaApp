import { useMemo } from 'react';
import { AppColors } from '../constants/colors';
import { useTheme } from '../providers/ThemeProvider';

/**
 * Memoriza una hoja de estilos generada a partir de los colores del tema activo.
 */
export function useThemedStyles<T>(createStyles: (colors: AppColors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => createStyles(colors), [createStyles, colors]);
}
