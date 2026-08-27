import { useCallback, useEffect, useState } from 'react';
import {
  getSettings,
  saveSettings,
  DEFAULT_SETTINGS,
  AppSettings,
} from '../services/repositories/settingsRepository';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings()
      .then((s) => {
        setSettings(s);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    saveSettings(patch).catch(() => {});
  }, []);

  return { settings, loaded, update };
}
