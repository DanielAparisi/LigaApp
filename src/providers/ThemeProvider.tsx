import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import {
  AppColors,
  DarkColors,
  getContrastTextColor,
  LightColors,
  ThemePreference,
} from '../constants/colors';

const THEME_STORAGE_KEY = 'ligaapp:theme_preference';
const ACCENT_STORAGE_KEY = 'ligaapp:accent_color';

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: 'dark' | 'light';
  isDark: boolean;
  accentColor: string | null;
  colors: AppColors;
  setThemePreference: (preference: ThemePreference) => void;
  setAccentColor: (color: string | null) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: 'Oscuro',
  resolvedTheme: 'dark',
  isDark: true,
  accentColor: null,
  colors: DarkColors,
  setThemePreference: () => {},
  setAccentColor: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('Oscuro');
  const [accentColor, setAccentColorState] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(ACCENT_STORAGE_KEY),
    ])
      .then(([savedTheme, savedAccent]) => {
        if (savedTheme === 'Oscuro' || savedTheme === 'Claro' || savedTheme === 'Sistema') {
          setThemePreferenceState(savedTheme);
        }
        if (savedAccent) {
          setAccentColorState(savedAccent);
        }
      })
      .catch(() => {});
  }, []);

  const setThemePreference = (preference: ThemePreference) => {
    setThemePreferenceState(preference);
    if (typeof window !== 'undefined') {
      AsyncStorage.setItem(THEME_STORAGE_KEY, preference).catch(() => {});
    }
  };

  const setAccentColor = (color: string | null) => {
    setAccentColorState(color);
    if (typeof window !== 'undefined') {
      if (color) {
        AsyncStorage.setItem(ACCENT_STORAGE_KEY, color).catch(() => {});
      } else {
        AsyncStorage.removeItem(ACCENT_STORAGE_KEY).catch(() => {});
      }
    }
  };

  const resolvedTheme: 'dark' | 'light' =
    themePreference === 'Sistema'
      ? systemScheme === 'light'
        ? 'light'
        : 'dark'
      : themePreference === 'Claro'
      ? 'light'
      : 'dark';

  const value = useMemo<ThemeContextValue>(() => {
    const baseColors = resolvedTheme === 'dark' ? DarkColors : LightColors;
    const activePrimary = accentColor ?? baseColors.primary;
    const colors: AppColors = accentColor
      ? {
          ...baseColors,
          primary: activePrimary,
          primaryDark: activePrimary,
          secondary: resolvedTheme === 'light' ? activePrimary : baseColors.secondary,
          text: {
            ...baseColors.text,
            onPrimary: getContrastTextColor(activePrimary),
          },
        }
      : baseColors;

    return {
      themePreference,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      accentColor,
      colors,
      setThemePreference,
      setAccentColor,
    };
  }, [themePreference, resolvedTheme, accentColor]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
