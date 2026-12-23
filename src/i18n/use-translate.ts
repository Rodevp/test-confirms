import { useCallback } from 'react';
import { useSettingsStore } from '../states/settings-store';
import type { Difficulty } from '../utils/difficulty';
import { commandName } from './command-names';
import { difficultyName } from './difficulty-names';
import { dictionaries, type StringKey } from './strings';

export interface Translator {
  readonly t: (key: StringKey) => string;
  readonly command: (id: string) => string;
  readonly difficulty: (id: Difficulty) => string;
  readonly language: 'es' | 'en';
}

export function useTranslate(): Translator {
  const language = useSettingsStore((state) => state.language);

  const t = useCallback(
    (key: StringKey) => dictionaries[language][key] ?? dictionaries.es[key] ?? key,
    [language],
  );

  const command = useCallback((id: string) => commandName(id, language), [language]);

  const difficulty = useCallback((id: Difficulty) => difficultyName(id, language), [language]);

  return { t, command, difficulty, language };
}
