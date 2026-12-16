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
export const Colors = {
  primary: '#FF6A13',
  primaryDark: '#E55A08',
  secondary: '#FFFFFF',
  roles: { arbitro: '#B8B2AE', jugador: '#4CAF50', espectador: '#8A847F' },
  status: { success: '#4CAF50', error: '#FF4D4D', warning: '#FF6A13', info: '#4DA3FF' },
  text: { primary: '#FFFFFF', secondary: '#B8B2AE', disabled: '#8A847F', onPrimary: '#0E0E0E' },
  background: { primary: '#0E0E0E', secondary: '#1C1A19', bar: '#171514', watermark: '#2C2826' },
  border: '#4A4542',
} as const;
