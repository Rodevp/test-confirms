import { useTranslate } from '../../i18n/use-translate';
import { useGameStore } from '../../states/game-store';
import { getDifficulty } from '../../utils/difficulty';
import type { StringKey } from '../../i18n/strings';

const PHASE_KEY: Record<string, StringKey> = {
  ready: 'game.phase.ready',
  buffer: 'game.phase.buffer',
  waiting: 'game.phase.waiting',
  timed: 'game.phase.timed',
  done: 'game.phase.done',
};

export function SessionHud() {
  const { t, difficulty: difficultyLabel } = useTranslate();
  const session = useGameStore((state) => state.session);
  const attempt = useGameStore((state) => state.attempt);
  const elapsed = useGameStore((state) => state.elapsedFrames);

  const difficulty = session ? getDifficulty(session.difficulty) : null;
  const phase = attempt?.phase ?? 'ready';
  const framesLeft =
    attempt && attempt.phase === 'timed' ? attempt.windowFrames - elapsed : null;

  // La ventana ya se cerro: se muestran los frames consumidos, en rojo
  const late = attempt?.phase === 'timed' && elapsed > attempt.windowFrames;

  // 360, media luna y super arrancan con el movimiento, no con un boton
  const startsWithMotion = attempt ? !attempt.needsStartButton : false;
  const phaseKey: StringKey =
    phase === 'ready' && startsWithMotion ? 'game.phase.readyMotion' : PHASE_KEY[phase];

  return (
    <div className="card game-hud">
      <span className="hud-pill">
        {t('game.attempt')}{' '}
        <strong>
          {attempt ? attempt.attemptNumber : 0} / {session?.total ?? 0}
        </strong>
      </span>

      <span className="hud-pill">
        {t('game.mode')} <strong>{session?.mode === 'nrs' ? t('menu.nrs') : t('menu.classic')}</strong>
      </span>

      <span className="hud-pill">
        {t('game.difficulty')}{' '}
        <strong>{difficulty ? difficultyLabel(difficulty.id) : '—'}</strong>
      </span>

      <span className={`hud-pill hud-pill--frames ${late ? 'hud-pill--frames--late' : ''}`}>
        {t('game.frames')}{' '}
        <strong>
          {late
            ? elapsed.toFixed(1)
            : framesLeft !== null
              ? framesLeft.toFixed(1)
              : (attempt?.windowFrames ?? '—')}
        </strong>
      </span>

      <span
        className={`hud-phase ${phase === 'timed' && !late ? 'hud-phase--timed' : ''} ${
          late ? 'hud-phase--late' : ''
        } ${phase === 'done' ? 'hud-phase--done' : ''}`}
      >
        {late ? t('game.phase.late') : t(phaseKey)}
      </span>
    </div>
  );
}
