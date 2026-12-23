import { animated, useSpring } from '@react-spring/web';
import { BUTTON_LETTER, DIR_GLYPH } from '../../utils/commands';
import type { Attempt } from '../../states/game-store';

type ChipState = 'idle' | 'done' | 'pending' | 'target';

interface CommandChipViewProps {
  readonly chip: Attempt['chips'][number];
  readonly state: ChipState;
}

/**
 * Los comandos no llevan color: son neutros. Solo el chip que toca pulsar
 * en este momento queda un poco mas claro que el resto.
 */
export function CommandChipView({ chip, state }: CommandChipViewProps) {
  const isActive = state === 'pending' || state === 'target';

  const { scale, opacity } = useSpring({
    scale: isActive ? 1.08 : 1,
    opacity: state === 'done' ? 0.3 : 1,
    config: { tension: 320, friction: 22 },
  });

  const classes = ['chip'];
  if (chip.kind === 'button') classes.push('chip--button');
  if (chip.kind === 'sep') classes.push('chip--sep');
  if (state === 'done') classes.push('chip--done');
  if (state === 'pending') classes.push('chip--pending');
  if (state === 'target') classes.push('chip--target');

  return (
    <animated.div className={classes.join(' ')} style={{ scale, opacity }}>
      {chip.kind === 'dir' && DIR_GLYPH[chip.dir ?? 'up']}
      {chip.kind === 'button' && (
        <>
          {chip.button}
          <span className="chip__sub">{BUTTON_LETTER[chip.button ?? 1]}</span>
        </>
      )}
      {chip.kind === 'sep' && '–'}
    </animated.div>
  );
}
