import { useEffect } from 'react';
import { useGameStore } from '../states/game-store';
import { playBlock, playHit, soundForPhase } from '../utils/audio';

/**
 * Sonidos del juego: el block suena cuando se bufferean las entradas de la
 * cadena y el hit suena cuando aparece la opcion de confirmar (senal azul).
 */
export function useGameAudio(): void {
  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state, previous) => {
      const phase = state.attempt?.phase ?? 'ready';
      const previousPhase = previous.attempt?.phase ?? 'ready';

      const sound = soundForPhase(phase, previousPhase);
      if (sound === 'hit') playHit();
      if (sound === 'block') playBlock();
    });

    return unsubscribe;
  }, []);
}
