import { useEffect } from 'react';
import { useBufferStore } from '../states/buffer-inputs';
import { useGameStore } from '../states/game-store';
import { playBlock, playHit, soundForInput, soundForPhase } from '../utils/audio';

/**
 * Sonidos del juego: cada golpe suena a block (como si te estuvieras
 * cubriendo) y el hit suena cuando aparece la opcion de confirmar, que es
 * donde se mide cuanto tardaste en confirmar la secuencia.
 */
export function useGameAudio(): void {
  useEffect(() => {
    const unsubscribeInputs = useBufferStore.subscribe((state, previous) => {
      const last = state.items[state.items.length - 1];
      const previousLast = previous.items[previous.items.length - 1];
      if (!last || last.id === previousLast?.id) return;

      const sound = soundForInput(last.kind);
      if (sound === 'block') playBlock();
    });

    const unsubscribeGame = useGameStore.subscribe((state, previous) => {
      const phase = state.attempt?.phase ?? 'ready';
      const previousPhase = previous.attempt?.phase ?? 'ready';

      const sound = soundForPhase(phase, previousPhase);
      if (sound === 'hit') playHit();
    });

    return () => {
      unsubscribeInputs();
      unsubscribeGame();
    };
  }, []);
}
