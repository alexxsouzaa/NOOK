import AsyncStorage from '@react-native-async-storage/async-storage';

export type TemperatureUnit = 'celsius' | 'fahrenheit';

export interface AppSettings {
  /** null = seguir o tema do sistema */
  darkMode: boolean | null;
  alertParams: boolean;
  taskReminders: boolean;
  measurementReminder: boolean;
  temperatureUnit: TemperatureUnit;
}

const STORAGE_KEY = 'aquamonitor:settings';

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: null,
  alertParams: true,
  taskReminders: true,
  measurementReminder: false,
  temperatureUnit: 'celsius',
};

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<void> {
  const current = await getSettings();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }));
}

/** Converte a temperatura para a unidade configurada. Retorna o texto do valor (sem unidade). */
export function formatTemperature(value: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') return String(Math.round((value * 9) / 5 + 32));
  return String(value);
}

export function temperatureUnitLabel(unit: TemperatureUnit): string {
  return unit === 'celsius' ? '°C' : '°F';
}
