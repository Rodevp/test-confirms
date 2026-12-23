import { useEffect } from 'react';
import { useSettingsStore } from '../states/settings-store';

export function useAppPreferences(): void {
  const theme = useSettingsStore((state) => state.theme);
  const language = useSettingsStore((state) => state.language);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
