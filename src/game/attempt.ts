import {
  CLASSIC_BUTTON_START_COMMANDS,
  CLASSIC_COMMANDS,
  NRS_COMMANDS,
  NRS_HIT,
  type CommandDef,
} from '../utils/commands';
import { getDifficulty, type Difficulty } from '../utils/difficulty';
import type { Dir, Mode, NrsButton, Step } from '../utils/types';

export type ChipKind = 'dir' | 'button' | 'sep';
export type AttemptPhase = 'ready' | 'buffer' | 'waiting' | 'timed' | 'done';

export interface CommandChip {
  readonly kind: ChipKind;
  readonly dir?: Dir;
  readonly button?: NrsButton;
  readonly group: 'buffer' | 'confirm';
  readonly index: number;
}

export interface Attempt {
  readonly id: string;
  readonly attemptNumber: number;
  readonly mode: Mode;
  readonly commandId: string;
  readonly chips: CommandChip[];
  readonly buffer: Step[];
  /** Secuencia de confirmacion: direccion(es) + golpe */
  readonly confirm: Step[];
  /**
   * true si el intento arranca con un boton. false cuando arranca con el
   * movimiento (360, media luna y super en clasico).
   */
  readonly needsStartButton: boolean;
  readonly windowFrames: number;
  readonly signalDelayMs: number;
  progress: number;
  confirmProgress: number;
  phase: AttemptPhase;
  signalAt: number | null;
  startedAt: number;
}

export interface AttemptOptions {
  readonly commandId?: string;
  readonly confirmButton?: NrsButton;
  readonly confirm?: Step[];
  readonly buffer?: Step[];
  readonly needsStartButton?: boolean;
  readonly windowFrames?: number;
  readonly signalDelayMs?: number;
}

/** En los jugadores clasicos solo los botones 1 (X) y 2 (Y) estan activos */
export const CLASSIC_BUTTONS: NrsButton[] = [1, 2];

/** En NRS los botones activos son 1 (X), 2 (Y), 3 (A) y 4 (B) */
export const NRS_BUTTONS: NrsButton[] = [1, 2, 3, 4];

/** Las secuencias de NRS son cortas: de 2 a 4 inputs */
export const MIN_SEQUENCE_INPUTS = 2;
export const MAX_SEQUENCE_INPUTS = 4;

/**
 * El azul no sale antes de este tiempo: hay margen para leer la cadena y
 * empezar a bufferear. Los colores siguen cambiando durante la espera.
 */
export const SIGNAL_MIN_DELAY_MS = 3000;

/** Margen random sobre el minimo, segun el modo */
const SIGNAL_RANDOM_MS: Record<Mode, number> = {
  nrs: 750,
  classic: 800,
};

export const pickButton = (pool: NrsButton[] = NRS_BUTTONS): NrsButton =>
  pool[Math.floor(Math.random() * pool.length)];

/**
 * Direcciones sueltas de NRS en la preparacion: atras o adelante. El abajo
 * no es un movimiento que se suelte antes de un golpe, asi que no aparece
 * solo (las cadenas de abajo van siempre en la confirmacion: ↓→, ↓←).
 */
const NRS_DIRS_BEFORE_BUTTON: Dir[] = ['left', 'right'];

const pickDir = (pool: Dir[]): Dir => pool[Math.floor(Math.random() * pool.length)];

const pickCommandId = (mode: Mode): string => {
  const pool = mode === 'classic' ? CLASSIC_COMMANDS : NRS_COMMANDS;
  return pool[Math.floor(Math.random() * pool.length)].id;
};

/** En NRS la confirmacion a veces es el doble golpe, sin movimiento */
const pickNrsCommandId = (): string =>
  Math.random() < 0.3 ? NRS_HIT.id : pickCommandId('nrs');

const dirStep = (dir: Dir): Step => ({ type: 'dir', dir });
const buttonStep = (button: NrsButton): Step => ({ type: 'button', button });

const classicBuffer = (command: CommandDef): Step[] =>
  command.steps.filter((step) => step.type === 'dir').map((step) => dirStep(step.dir));

/**
 * Secuencia de NRS: 2 a 4 inputs. Son golpes, o una direccion (atras o
 * adelante) seguida de golpes: nunca solo direcciones, ni varias
 * direcciones en la misma cadena. La cadena siempre termina en boton y el
 * mismo boton nunca se repite tres veces seguidas, como en el juego.
 */
const nrsBuffer = (): Step[] => {
  const length =
    MIN_SEQUENCE_INPUTS +
    Math.floor(Math.random() * (MAX_SEQUENCE_INPUTS - MIN_SEQUENCE_INPUTS + 1));
  const steps: Step[] = [];

  // Como mucho una direccion, y siempre al principio de la cadena
  const withDirection = Math.random() < 0.4;
  if (withDirection) steps.push(dirStep(pickDir(NRS_DIRS_BEFORE_BUTTON)));

  const hits = withDirection ? length - 1 : length;
  for (let index = 0; index < hits; index += 1) {
    const previous = steps[steps.length - 1];
    const beforePrevious = steps[steps.length - 2];
    const repeatsButton =
      previous?.type === 'button' &&
      beforePrevious?.type === 'button' &&
      previous.button === beforePrevious.button;

    const pool =
      repeatsButton && previous?.type === 'button'
        ? NRS_BUTTONS.filter((button) => button !== previous.button)
        : NRS_BUTTONS;
    steps.push(buttonStep(pickButton(pool)));
  }

  return steps;
};

/**
 * Confirmacion de NRS: siempre una cadena. O el movimiento de dos teclas
 * mas el golpe (por ejemplo ↓→ 1), o el doble golpe (dos botones como 2 3).
 * Nunca una direccion suelta ni un boton suelto.
 */
const nrsConfirm = (command: CommandDef, hitButton: NrsButton): Step[] => {
  const motion = command.steps
    .filter((step) => step.type === 'dir')
    .map((step) => dirStep((step as { dir: Dir }).dir));

  if (motion.length > 0) return [...motion, buttonStep(hitButton)];

  const others = NRS_BUTTONS.filter((button) => button !== hitButton);
  return [buttonStep(hitButton), buttonStep(pickButton(others))];
};

const chipOf = (step: Step, group: 'buffer' | 'confirm', index: number): CommandChip => {
  if (step.type === 'dir') return { kind: 'dir', dir: step.dir, group, index };
  if (step.type === 'button') return { kind: 'button', button: step.button, group, index };
  return { kind: 'sep', group, index };
};

export const buildAttempt = (
  mode: Mode,
  difficulty: Difficulty,
  attemptNumber: number,
  options: AttemptOptions = {},
): Attempt => {
  const window = getDifficulty(difficulty);
  const windowFrames =
    options.windowFrames ??
    window.min + Math.floor(Math.random() * (window.max - window.min + 1));

  const commandId =
    options.commandId ?? (mode === 'nrs' ? pickNrsCommandId() : pickCommandId('classic'));

  const pool = mode === 'classic' ? CLASSIC_COMMANDS : NRS_COMMANDS;
  const command =
    pool.find((item) => item.id === commandId) ?? (mode === 'nrs' ? NRS_HIT : pool[0]);

  const hitButton =
    options.confirmButton ?? pickButton(mode === 'classic' ? CLASSIC_BUTTONS : NRS_BUTTONS);

  const buffer = options.buffer ?? (mode === 'classic' ? classicBuffer(command) : nrsBuffer());

  const confirm =
    options.confirm ??
    (mode === 'classic' ? [buttonStep(hitButton)] : nrsConfirm(command, hitButton));

  const chips: CommandChip[] = [
    ...buffer.map((step, index) => chipOf(step, 'buffer', index)),
    ...confirm.map((step, index) => chipOf(step, 'confirm', index)),
  ];

  const needsStartButton =
    options.needsStartButton ??
    (mode === 'nrs' ? true : CLASSIC_BUTTON_START_COMMANDS.includes(commandId));

  // La senal sale en random, pero nunca antes de SIGNAL_MIN_DELAY_MS: primero
  // hay tiempo de leer la cadena y bufferear, y despues el azul puede caer en
  // cualquier momento.
  const signalDelayMs =
    options.signalDelayMs ??
    SIGNAL_MIN_DELAY_MS + Math.floor(Math.random() * SIGNAL_RANDOM_MS[mode]);

  return {
    id: `${attemptNumber}-${Date.now()}`,
    attemptNumber,
    mode,
    commandId,
    chips,
    buffer,
    confirm,
    needsStartButton,
    windowFrames,
    signalDelayMs,
    progress: 0,
    confirmProgress: 0,
    phase: 'ready',
    signalAt: null,
    startedAt: performance.now(),
  };
};
