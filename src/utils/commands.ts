import type { Dir, NrsButton, Step } from './types';

export const DIR_GLYPH: Record<Dir, string> = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  upLeft: '↖',
  upRight: '↗',
  downLeft: '↙',
  downRight: '↘',
};

/** 1: X 2: Y 3: A 4: B (mapeo NRS de la skill) */
export const BUTTON_LETTER: Record<NrsButton, string> = {
  1: 'X',
  2: 'Y',
  3: 'A',
  4: 'B',
};

export const NRS_BUTTONS: NrsButton[] = [1, 2, 3, 4];

const dir = (value: Dir): Step => ({ type: 'dir', dir: value });
const sep = (): Step => ({ type: 'sep' });

export interface CommandDef {
  readonly id: string;
  readonly name: string;
  readonly steps: Step[];
}

/** Comandos clasicos (skill) */
export const CLASSIC_COMMANDS: CommandDef[] = [
  { id: 'shoryuken', name: 'Shoryuken', steps: [dir('right'), dir('down'), dir('downRight'), dir('right')] },
  { id: 'haduken', name: 'Hadouken', steps: [dir('down'), dir('downRight'), dir('right')] },
  { id: 'tatsu', name: 'Tatsu', steps: [dir('down'), dir('downLeft'), dir('left')] },
  {
    id: '360',
    name: '360',
    steps: [dir('left'), dir('downLeft'), dir('down'), dir('downRight'), dir('right'), dir('upRight')],
  },
  {
    id: 'media-luna',
    name: 'Media luna',
    steps: [dir('left'), dir('downLeft'), dir('down'), dir('downRight'), dir('right')],
  },
  {
    id: 'super',
    name: 'Super',
    steps: [dir('down'), dir('downRight'), dir('right'), sep(), dir('down'), dir('downRight'), dir('right')],
  },
];

/**
 * Comandos NRS: la confirmacion siempre es una cadena. Una direccion suelta
 * (atras o adelante) no es un movimiento, asi que nunca va sola.
 */
export const NRS_COMMANDS: CommandDef[] = [
  { id: 'df', name: '↓→', steps: [dir('down'), dir('right')] },
  { id: 'db', name: '↓←', steps: [dir('down'), dir('left')] },
  { id: 'bf', name: '←→', steps: [dir('left'), dir('right')] },
];

/** NRS: confirmacion con doble golpe (dos botones) */
export const NRS_HIT: CommandDef = { id: 'hit', name: 'doble golpe', steps: [] };

/**
 * En clasico estos comandos arrancan con un boton (1 o 2) y luego el
 * movimiento. Los motions largos (360 y media luna) arrancan directamente
 * con el movimiento, sin boton previo.
 */
export const CLASSIC_BUTTON_START_COMMANDS: readonly string[] = [
  'shoryuken',
  'haduken',
  'tatsu',
  'super',
];

export const stepLabel = (step: Step): string => {
  if (step.type === 'dir') return DIR_GLYPH[step.dir];
  if (step.type === 'sep') return '–';
  return String(step.button);
};

export const stepSubLabel = (step: Step): string => {
  if (step.type === 'button') return BUTTON_LETTER[step.button];
  return '';
};

export const stepIsDirection = (step: Step): boolean => step.type === 'dir';
export const stepIsButton = (step: Step): boolean => step.type === 'button';
