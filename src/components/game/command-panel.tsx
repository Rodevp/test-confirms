import { LuGamepad2 } from 'react-icons/lu';
import { useTranslate } from '../../i18n/use-translate';
import type { Attempt, CommandChip } from '../../states/game-store';
import { CommandChipView } from './command-chip';

interface CommandPanelProps {
  readonly attempt: Attempt | null;
}

type ChipState = 'idle' | 'done' | 'pending' | 'target';

const chipState = (attempt: Attempt, chip: CommandChip): ChipState => {
  if (chip.group === 'buffer') {
    if (chip.index < attempt.progress) return 'done';
    if (chip.index === attempt.progress) return 'pending';
    return 'idle';
  }
  if (attempt.phase !== 'timed') return 'idle';
  if (chip.index < attempt.confirmProgress) return 'done';
  if (chip.index === attempt.confirmProgress) return 'target';
  return 'idle';
};

/**
 * Panel de comando: siempre neutro. El color vive en el cuadro de senal,
 * que va aparte (ver color-box.tsx).
 */
export function CommandPanel({ attempt }: CommandPanelProps) {
  const { t, command } = useTranslate();

  const bufferChips = attempt?.chips.filter((chip) => chip.group === 'buffer') ?? [];
  const confirmChips = attempt?.chips.filter((chip) => chip.group === 'confirm') ?? [];
  const isReady = attempt?.phase === 'ready';

  const hint = !attempt
    ? ''
    : attempt.phase === 'ready'
      ? t('game.hint.ready')
      : attempt.phase === 'buffer'
        ? t('game.hint.buffer')
        : attempt.phase === 'waiting'
          ? t('game.hint.waiting')
          : attempt.phase === 'timed'
            ? t('game.hint.timed')
            : t('game.hint.done');

  return (
    <div className="card command-panel">
      <div className="card__head">
        <span className="card__title">{t('game.commandTitle')}</span>
        <span className="card__meta">{attempt ? command(attempt.commandId) : '—'}</span>
      </div>

      {isReady ? (
        <div className="ready-box">
          <div className="ready-box__title">{t('game.readyTitle')}</div>
          <p className="ready-box__body">{t('game.readyBody')}</p>
          <p className="ready-box__note">{t('game.readyNrs')}</p>
          <div className="ready-box__pulse">
            <LuGamepad2 />
            {t('game.hint.ready')}
          </div>
        </div>
      ) : (
        <>
          <div className="command-group">
            <div className="command-group__label">
              {attempt?.mode === 'nrs' ? t('game.sequence') : t('game.preparation')}
            </div>
            <div className="chip-row">
              {bufferChips.map((chip) => (
                <CommandChipView
                  key={`buffer-${chip.kind}-${chip.index}`}
                  chip={chip}
                  state={attempt ? chipState(attempt, chip) : 'idle'}
                />
              ))}
            </div>
          </div>

          <div className="command-group">
            <div className="command-group__label">
              {attempt?.mode === 'nrs' ? t('game.command') : t('game.confirmation')}
            </div>
            <div className="chip-row">
              {confirmChips.map((chip) => (
                <CommandChipView
                  key={`confirm-${chip.kind}-${chip.index}`}
                  chip={chip}
                  state={attempt ? chipState(attempt, chip) : 'idle'}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <div className="command-hint">
        <strong>&gt;</strong>
        {hint}
      </div>
    </div>
  );
}
