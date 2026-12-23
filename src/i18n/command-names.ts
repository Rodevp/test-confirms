import type { Language } from './strings';

export const COMMAND_NAMES: Record<string, Record<Language, string>> = {
  shoryuken: { es: 'Shoryuken', en: 'Shoryuken' },
  haduken: { es: 'Hadouken', en: 'Hadouken' },
  tatsu: { es: 'Tatsu', en: 'Tatsu' },
  '360': { es: '360', en: '360' },
  'media-luna': { es: 'Media luna', en: 'Half moon' },
  super: { es: 'Super', en: 'Super' },
  df: { es: '↓→', en: '↓→' },
  db: { es: '↓←', en: '↓←' },
  bf: { es: '←→', en: '←→' },
  f: { es: '→', en: '→' },
  b: { es: '←', en: '←' },
  hit: { es: 'golpe', en: 'hit' },
};

export const commandName = (id: string, language: Language): string =>
  COMMAND_NAMES[id]?.[language] ?? id;
