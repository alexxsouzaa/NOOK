import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import { useColorScheme } from 'react-native';
import { colors, ColorTheme } from './colors';
import { getSettings, saveSettings } from '../services/repositories/settingsRepository';

type ThemeContextType = {
  isDark: boolean;
  colors: ColorTheme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  colors: colors.light,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useColorScheme();
  const { setColorScheme } = useNativeWindColorScheme();
  // null = seguir o sistema
  const [override, setOverride] = useState<boolean | null>(null);

  useEffect(() => {
    getSettings()
      .then((s) => setOverride(s.darkMode))
      .catch(() => {});
  }, []);

  const currentIsDark = override === null ? systemColorScheme === 'dark' : override;

  useEffect(() => {
    setColorScheme(currentIsDark ? 'dark' : 'light');
  }, [currentIsDark, setColorScheme]);

  const toggleTheme = () => {
    const base = override === null ? systemColorScheme === 'dark' : override;
    const next = !base;
    setOverride(next);
    saveSettings({ darkMode: next }).catch(() => {});
  };

  return (
    <ThemeContext.Provider
      value={{
        isDark: currentIsDark,
        colors: currentIsDark ? colors.dark : colors.light,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  return context;
}
