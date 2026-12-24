import { useEffect } from 'react';
import { useBufferStore } from '../states/buffer-inputs';
import { useGameStore } from '../states/game-store';
import {
  playBlock,
  playHit,
  soundForInput,
  soundForPhase,
  soundForResult,
} from '../utils/audio';

/**
 * Sonidos del juego: cada golpe suena a block (como si te estuvieras
 * cubriendo), el hit suena junto con el color azul y vuelve a sonar si
 * confirmas dentro del rango de frames; si confirmas tarde o antes, block.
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

      const phaseSound = soundForPhase(phase, previousPhase);
      if (phaseSound === 'hit') playHit();

      if (phase === 'done' && previousPhase !== 'done') {
        const status = state.results[state.results.length - 1]?.status;
        const resultSound = soundForResult(status);
        if (resultSound === 'hit') playHit();
        if (resultSound === 'block') playBlock();
      }
    });

    return () => {
      unsubscribeInputs();
      unsubscribeGame();
    };
  }, []);
}
