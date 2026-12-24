import { describe, expect, it } from 'vitest';
import { soundForInput, soundForPhase, soundForResult } from './audio';

describe('sonidos del juego', () => {
  it('el hit suena junto con el color azul', () => {
    expect(soundForPhase('timed', 'waiting')).toBe('hit');
    expect(soundForPhase('timed', 'buffer')).toBe('hit');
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

  it('confirmar dentro del rango de frames suena hit', () => {
    expect(soundForResult('ok')).toBe('hit');
  });

  it('pronto, tarde o sin preparar suenan block', () => {
    expect(soundForResult('pronto')).toBe('block');
    expect(soundForResult('tarde')).toBe('block');
    expect(soundForResult('sin-preparar')).toBe('block');
    expect(soundForResult(undefined)).toBeNull();
  });
});
