import type { Difficulty } from '../utils/difficulty';
import type { Language } from './strings';

export const DIFFICULTY_NAMES: Record<Difficulty, Record<Language, string>> = {
  normal: { es: 'Normal', en: 'Normal' },
  competitivo: { es: 'Competitivo', en: 'Competitive' },
  experto: { es: 'Experto', en: 'Expert' },
};

export const difficultyName = (id: Difficulty, language: Language): string =>
  DIFFICULTY_NAMES[id]?.[language] ?? id;
