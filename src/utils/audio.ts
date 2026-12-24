import blockUrl from '../assets/block.mp3';
import hitUrl from '../assets/hit.mp3';
import type { AttemptPhase } from '../game/attempt';

/** Volumen de los efectos: Tapados para que no cansen al repetir */
const VOLUME = 0.55;

const hitAudio = new Audio(hitUrl);
const blockAudio = new Audio(blockUrl);

hitAudio.volume = VOLUME;
blockAudio.volume = VOLUME;

const play = (audio: HTMLAudioElement): void => {
  try {
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  } catch {
    // el navegador puede bloquear el audio hasta que haya una interaccion
  }
};

/** Sonido del hit: cuando aparece la opcion de confirmar (senal azul) */
export const playHit = (): void => play(hitAudio);

/** Sonido del block: cuando se bufferean las entradas de la cadena */
export const playBlock = (): void => play(blockAudio);

export type GameSound = 'hit' | 'block' | null;

/**
 * Que sonido toca en cada cambio de fase del intento: el block suena cuando
 * se bufferean las entradas y el hit cuando aparece la opcion de confirmar.
 */
export const soundForPhase = (
  phase: AttemptPhase,
  previousPhase: AttemptPhase,
): GameSound => {
  if (phase === 'buffer' && previousPhase !== 'buffer') return 'block';
  if (phase === 'timed' && previousPhase !== 'timed') return 'hit';
  return null;
};
