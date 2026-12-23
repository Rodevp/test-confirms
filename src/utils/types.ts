export type Dir =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'upLeft'
  | 'upRight'
  | 'downLeft'
  | 'downRight';

/** Botones NRS definidos por la skill: 1: X 2: Y 3: A 4: B */
export type NrsButton = 1 | 2 | 3 | 4;

export type FaceButton = 'A' | 'B' | 'X' | 'Y';

export type Step =
  | { readonly type: 'dir'; readonly dir: Dir }
  | { readonly type: 'sep' }
  | { readonly type: 'button'; readonly button: NrsButton };

export type Mode = 'classic' | 'nrs';

export type AttemptStatus = 'ok' | 'pronto' | 'tarde' | 'sin-preparar';

export type AttemptPhase = 'setup' | 'waiting' | 'timed' | 'done';
