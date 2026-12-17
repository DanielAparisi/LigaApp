/**
 * 🎯 EJERCICIO 3: PALETA DE COLORES
 * 
 * OBJETIVO: Centralizar todos los colores de la aplicación
 * 
 * QUÉ TIENES QUE IMPLEMENTAR:
 * 1. Colores principales de la Liga (verde fútbol, blanco, etc.)
 * 2. Colores específicos para cada tipo de usuario:
 *    - Árbitro: Negro/gris oscuro
 *    - Jugador: Verde
 *    - Espectador: Gris
 * 3. Colores de estado para la UI:
 *    - Éxito: Verde
 *    - Error: Rojo
 *    - Warning: Naranja
 *    - Info: Azul
 * 4. Colores para fondos, texto, bordes
 * 
 * ESTRUCTURA SUGERIDA:
 * export const Colors = {
 *   primary: '...',
 *   secondary: '...',
 *   roles: { arbitro: '...', jugador: '...', espectador: '...' },
 *   status: { success: '...', error: '...', warning: '...', info: '...' },
 *   text: { primary: '...', secondary: '...', disabled: '...' },
 *   background: { primary: '...', secondary: '...' }
 * }
 * 
 * RESULTADO ESPERADO:
 * - Objeto Colors exportado con toda la paleta
 * - Fácil mantenimiento y cambio de tema
 */
export interface AppColors {
  primary: string;
  primaryDark: string;
  secondary: string;
  roles: { arbitro: string; jugador: string; espectador: string };
  status: { success: string; error: string; warning: string; info: string };
  text: { primary: string; secondary: string; disabled: string; onPrimary: string };
  background: { primary: string; secondary: string; bar: string; watermark: string };
  border: string;
}

export type ThemePreference = 'Oscuro' | 'Claro' | 'Sistema';

export const DarkColors: AppColors = {
  primary: '#FF6A13',
  primaryDark: '#E55A08',
  secondary: '#FFFFFF',
  roles: { arbitro: '#B8B2AE', jugador: '#4CAF50', espectador: '#8A847F' },
  status: { success: '#4CAF50', error: '#FF4D4D', warning: '#FF6A13', info: '#4DA3FF' },
  text: { primary: '#FFFFFF', secondary: '#B8B2AE', disabled: '#8A847F', onPrimary: '#0E0E0E' },
  background: { primary: '#0E0E0E', secondary: '#1C1A19', bar: '#171514', watermark: '#2C2826' },
  border: '#4A4542',
};

export const LightColors: AppColors = {
  primary: '#1E4E79',
  primaryDark: '#163B5C',
  secondary: '#1E4E79',
  roles: { arbitro: '#475569', jugador: '#2E7D32', espectador: '#64748B' },
  status: { success: '#2E7D32', error: '#DC2626', warning: '#D97706', info: '#1D4ED8' },
  text: { primary: '#0F172A', secondary: '#475569', disabled: '#94A3B8', onPrimary: '#FFFFFF' },
  background: { primary: '#FFFFFF', secondary: '#F1F5F9', bar: '#F8FAFC', watermark: '#E2E8F0' },
  border: '#CBD5E1',
};

export const ACCENT_COLORS = ['#FF6A13', '#1E4E79', '#22C55E', '#EAB308'] as const;

export function getContrastTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#0E0E0E' : '#FFFFFF';
}

export const Colors = DarkColors;
