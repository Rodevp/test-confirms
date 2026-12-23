import { describe, expect, it } from 'vitest';
import { commandName } from './command-names';
import { difficultyName } from './difficulty-names';
import { DIFFICULTIES } from '../utils/difficulty';
import { dictionaries } from './strings';

describe('traducciones', () => {
  it('los modos de dificultad se traducen al idioma activo', () => {
    expect(difficultyName('normal', 'es')).toBe('Normal');
    expect(difficultyName('competitivo', 'es')).toBe('Competitivo');
    expect(difficultyName('experto', 'es')).toBe('Experto');

    expect(difficultyName('normal', 'en')).toBe('Normal');
    expect(difficultyName('competitivo', 'en')).toBe('Competitive');
    expect(difficultyName('experto', 'en')).toBe('Expert');
  });

  it('ningun modo de dificultad se queda en español en ingles', () => {
    const english = DIFFICULTIES.map((difficulty) => difficultyName(difficulty.id, 'en'));
    expect(english).toEqual(['Normal', 'Competitive', 'Expert']);
    expect(english).not.toContain('Competitivo');
    expect(english).not.toContain('Experto');
  });

  it('el diccionario tiene las mismas claves en los dos idiomas', () => {
    expect(Object.keys(dictionaries.en).sort()).toEqual(Object.keys(dictionaries.es).sort());
  });

  it('los nombres de comando se traducen por id', () => {
    expect(commandName('media-luna', 'es')).toBe('Media luna');
    expect(commandName('media-luna', 'en')).toBe('Half moon');
    expect(commandName('shoryuken', 'es')).toBe('Shoryuken');
  });
});
