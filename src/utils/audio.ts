import blockUrl from '../assets/block.mp3';
import hitUrl from '../assets/hit.mp3';
import type { AttemptPhase } from '../game/attempt';
import type { BufferedKind } from '../states/buffer-inputs';
import type { AttemptStatus } from '../utils/types';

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

/** Sonido del block: con cada golpe, como si te estuvieras cubriendo */
export const playBlock = (): void => play(blockAudio);

export type GameSound = 'hit' | 'block' | null;

/**
 * Que sonido toca en cada cambio de fase del intento: el hit suena cuando
 * aparece la opcion de confirmar, que es donde se mide cuanto tardaste.
 */
export const soundForPhase = (
  phase: AttemptPhase,
  previousPhase: AttemptPhase,
): GameSound => {
  if (phase === 'timed' && previousPhase !== 'timed') return 'hit';
  return null;
};

/**
 * Que sonido toca con cada input: los golpes (botones) suenan block, como si
 * te estuvieras cubriendo; las direcciones van en silencio.
 */
export const soundForInput = (kind: BufferedKind): GameSound => {
  if (kind === 'button') return 'block';
  return null;
};

/**
 * Que sonido toca al cerrar el intento: si se confirmo dentro del rango de
 * frames, otro hit; si no (pronto, tarde o sin preparar), block.
 */
export const soundForResult = (status: AttemptStatus | undefined): GameSound => {
  if (!status) return null;
  return status === 'ok' ? 'hit' : 'block';
};
