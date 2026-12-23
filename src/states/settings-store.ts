import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Difficulty } from '../utils/difficulty';
import type { Language } from '../i18n/strings';
import type { Mode } from '../utils/types';

export type Theme = 'dark' | 'light';

interface SettingsState {
  mode: Mode;
  difficulty: Difficulty;
  totalAttempts: number;
  language: Language;
  theme: Theme;
  setMode: (mode: Mode) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setTotalAttempts: (total: number) => void;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mode: 'classic',
      difficulty: 'normal',
      totalAttempts: 10,
      language: 'es',
      theme: 'dark',
      setMode: (mode) => set({ mode }),
      setDifficulty: (difficulty) => set({ difficulty }),
      setTotalAttempts: (totalAttempts) => set({ totalAttempts }),
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'es' ? 'en' : 'es' })),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'test-reactions.settings' },
  ),
);
