export type Difficulty = 'normal' | 'competitivo' | 'experto';

export interface DifficultyDef {
  readonly id: Difficulty;
  readonly min: number;
  readonly max: number;
  readonly hint: string;
}

/** Ventanas de confirmacion (frames) segun la skill */
export const DIFFICULTIES: DifficultyDef[] = [
  { id: 'normal', min: 18, max: 22, hint: '18 a 22 frames' },
  { id: 'competitivo', min: 15, max: 18, hint: '15 a 18 frames' },
  { id: 'experto', min: 12, max: 15, hint: '12 a 15 frames' },
];

export const ATTEMPT_OPTIONS = [10, 15, 20, 25] as const;

export type AttemptOption = (typeof ATTEMPT_OPTIONS)[number];

export const getDifficulty = (id: Difficulty): DifficultyDef =>
  DIFFICULTIES.find((item) => item.id === id) ?? DIFFICULTIES[0];
