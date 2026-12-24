import { describe, expect, it } from 'vitest';
import { soundForPhase } from './audio';

describe('sonidos del juego', () => {
  it('el block suena cuando se bufferean las entradas', () => {
    expect(soundForPhase('buffer', 'ready')).toBe('block');
  });

  it('el hit suena cuando aparece la opcion de confirmar', () => {
    expect(soundForPhase('timed', 'waiting')).toBe('hit');
  });

  it('no repite el sonido si la fase no cambia', () => {
    expect(soundForPhase('buffer', 'buffer')).toBeNull();
    expect(soundForPhase('timed', 'timed')).toBeNull();
  });

  it('no suena nada en las demas fases', () => {
    expect(soundForPhase('ready', 'done')).toBeNull();
    expect(soundForPhase('waiting', 'buffer')).toBeNull();
    expect(soundForPhase('done', 'timed')).toBeNull();
  });
});
