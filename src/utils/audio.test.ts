import { describe, expect, it } from 'vitest';
import { soundForInput, soundForPhase } from './audio';

describe('sonidos del juego', () => {
  it('el hit suena cuando aparece la opcion de confirmar', () => {
    expect(soundForPhase('timed', 'waiting')).toBe('hit');
  });

  it('no repite el hit si la fase no cambia', () => {
    expect(soundForPhase('timed', 'timed')).toBeNull();
  });

  it('no suena nada en las demas fases', () => {
    expect(soundForPhase('ready', 'done')).toBeNull();
    expect(soundForPhase('buffer', 'ready')).toBeNull();
    expect(soundForPhase('waiting', 'buffer')).toBeNull();
    expect(soundForPhase('done', 'timed')).toBeNull();
  });

  it('los golpes suenan block', () => {
    expect(soundForInput('button')).toBe('block');
  });

  it('las direcciones van en silencio', () => {
    expect(soundForInput('dir')).toBeNull();
  });
});
