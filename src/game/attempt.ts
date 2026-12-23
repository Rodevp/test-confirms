import { CLASSIC_COMMANDS, NRS_COMMANDS, type CommandDef } from '../utils/commands';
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

export const pickButton = (pool: NrsButton[] = NRS_BUTTONS): NrsButton =>
  pool[Math.floor(Math.random() * pool.length)];

/** En el buffer de NRS solo direcciones cardinales: cada input es una tecla */
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

const pickDir = (): Dir => DIRS[Math.floor(Math.random() * DIRS.length)];

const pickCommandId = (mode: Mode): string => {
  const pool = mode === 'classic' ? CLASSIC_COMMANDS : NRS_COMMANDS;
  return pool[Math.floor(Math.random() * pool.length)].id;
};

const dirStep = (dir: Dir): Step => ({ type: 'dir', dir });
const buttonStep = (button: NrsButton): Step => ({ type: 'button', button });

const classicBuffer = (command: CommandDef): Step[] =>
  command.steps.filter((step) => step.type === 'dir').map((step) => dirStep(step.dir));

/**
 * Secuencia de NRS: 2 a 4 inputs mezclando botones y direcciones
 * (por ejemplo "izquierda + 1", "1, 1" o "2, 2").
 */
const nrsBuffer = (): Step[] => {
  const length =
    MIN_SEQUENCE_INPUTS +
    Math.floor(Math.random() * (MAX_SEQUENCE_INPUTS - MIN_SEQUENCE_INPUTS + 1));
  const steps: Step[] = [];
  for (let index = 0; index < length; index += 1) {
    steps.push(Math.random() < 0.5 ? buttonStep(pickButton()) : dirStep(pickDir()));
  }
  return steps;
};

/**
 * Confirmacion de NRS: el comando (direccion) + el golpe, con la
 * posibilidad de un golpe doble de botones (por ejemplo "3, 4").
 */
const nrsConfirm = (command: CommandDef, hitButton: NrsButton): Step[] => {
  const dirs = command.steps
    .filter((step) => step.type === 'dir')
    .map((step) => dirStep((step as { dir: Dir }).dir));

  const hit: Step[] = [buttonStep(hitButton)];
  if (dirs.length === 2 && Math.random() < 0.25) {
    let second = pickButton();
    while (second === hitButton) second = pickButton();
    hit.push(buttonStep(second));
  }

  return [...dirs, ...hit];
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

  const commandId = options.commandId ?? pickCommandId(mode);
  const pool = mode === 'classic' ? CLASSIC_COMMANDS : NRS_COMMANDS;
  const command = pool.find((item) => item.id === commandId) ?? pool[0];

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

  const signalDelayMs =
    options.signalDelayMs ??
    (mode === 'classic'
      ? 250 + Math.floor(Math.random() * 650)
      : 150 + Math.floor(Math.random() * 450));

  return {
    id: `${attemptNumber}-${Date.now()}`,
    attemptNumber,
    mode,
    commandId,
    chips,
    buffer,
    confirm,
    windowFrames,
    signalDelayMs,
    progress: 0,
    confirmProgress: 0,
    phase: 'ready',
    signalAt: null,
    startedAt: performance.now(),
  };
};
