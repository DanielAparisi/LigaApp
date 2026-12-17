import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { AppColors, DarkColors, LightColors, ThemePreference } from '../constants/colors';

const THEME_STORAGE_KEY = 'ligaapp:theme_preference';

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: 'dark' | 'light';
  isDark: boolean;
  colors: AppColors;
  setThemePreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: 'Oscuro',
  resolvedTheme: 'dark',
  isDark: true,
  colors: DarkColors,
  setThemePreference: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('Oscuro');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'Oscuro' || saved === 'Claro' || saved === 'Sistema') {
          setThemePreferenceState(saved);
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

  const resolvedTheme: 'dark' | 'light' =
    themePreference === 'Sistema'
      ? systemScheme === 'light'
        ? 'light'
        : 'dark'
      : themePreference === 'Claro'
      ? 'light'
      : 'dark';

  const value = useMemo<ThemeContextValue>(
    () => ({
      themePreference,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      colors: resolvedTheme === 'dark' ? DarkColors : LightColors,
      setThemePreference,
    }),
    [themePreference, resolvedTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
