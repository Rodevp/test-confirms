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
  readonly confirm: NrsButton;
  readonly windowFrames: number;
  readonly signalDelayMs: number;
  progress: number;
  phase: AttemptPhase;
  signalAt: number | null;
  startedAt: number;
}

export interface AttemptOptions {
  readonly commandId?: string;
  readonly confirmButton?: NrsButton;
  readonly buffer?: Step[];
  readonly windowFrames?: number;
  readonly signalDelayMs?: number;
}

/** En los jugadores clasicos solo los botones 1 (X) y 2 (Y) estan activos */
export const CLASSIC_BUTTONS: NrsButton[] = [1, 2];

/** En NRS los botones activos son 1 (X), 2 (Y), 3 (A) y 4 (B) */
export const NRS_BUTTONS: NrsButton[] = [1, 2, 3, 4];

/** Tope de inputs por secuencia en NRS (buffer + confirmacion) */
export const MAX_SEQUENCE_INPUTS = 10;

export const pickButton = (pool: NrsButton[] = NRS_BUTTONS): NrsButton =>
  pool[Math.floor(Math.random() * pool.length)];

const pickCommandId = (mode: Mode): string => {
  const pool = mode === 'classic' ? CLASSIC_COMMANDS : NRS_COMMANDS;
  return pool[Math.floor(Math.random() * pool.length)].id;
};

const dirStep = (dir: Dir): Step => ({ type: 'dir', dir });
const buttonStep = (button: NrsButton): Step => ({ type: 'button', button });

const classicBuffer = (command: CommandDef): Step[] =>
  command.steps.filter((step) => step.type === 'dir').map((step) => dirStep(step.dir));

const nrsBuffer = (command: CommandDef): Step[] => {
  const steps: Step[] = [];
  const before = Math.floor(Math.random() * 4);
  for (let index = 0; index < before; index += 1) {
    steps.push(buttonStep(pickButton()));
  }

  if (Math.random() < 0.7) {
    command.steps.filter((step) => step.type === 'dir').forEach((step) => {
      steps.push(dirStep((step as { dir: Dir }).dir));
    });
  }

  const after = Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 3) : 0;
  for (let index = 0; index < after; index += 1) {
    steps.push(buttonStep(pickButton()));
  }

  if (steps.length === 0) steps.push(buttonStep(pickButton()));

  return steps.slice(0, MAX_SEQUENCE_INPUTS - 1);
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

  const confirmButton =
    options.confirmButton ?? pickButton(mode === 'classic' ? CLASSIC_BUTTONS : NRS_BUTTONS);
  const buffer = options.buffer ?? (mode === 'classic' ? classicBuffer(command) : nrsBuffer(command));

  const chips: CommandChip[] = buffer.map((step, index) => {
    if (step.type === 'dir') {
      return {
        kind: 'dir',
        dir: step.dir,
        group: 'buffer',
        index,
      };
    }
    if (step.type === 'button') {
      return {
        kind: 'button',
        button: step.button,
        group: 'buffer',
        index,
      };
    }
    return { kind: 'sep', group: 'buffer', index };
  });

  chips.push({
    kind: 'button',
    button: confirmButton,
    group: 'confirm',
    index: buffer.length,
  });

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
    confirm: confirmButton,
    windowFrames,
    signalDelayMs,
    progress: 0,
    phase: 'ready',
    signalAt: null,
    startedAt: performance.now(),
  };
};
