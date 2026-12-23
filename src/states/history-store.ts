import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AttemptStatus, Mode } from '../utils/types';
import type { Difficulty } from '../utils/difficulty';

export interface AttemptResult {
  readonly id: string;
  readonly attemptNumber: number;
  readonly mode: Mode;
  readonly difficulty: Difficulty;
  readonly commandId: string;
  readonly frames: number | null;
  readonly status: AttemptStatus;
  readonly windowFrames: number;
  readonly at: number;
}

interface HistoryState {
  results: AttemptResult[];
  addResult: (result: AttemptResult) => void;
  clearHistory: () => void;
}

const MAX_HISTORY = 200;

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      results: [],
      addResult: (result) =>
        set((state) => ({ results: [result, ...state.results].slice(0, MAX_HISTORY) })),
      clearHistory: () => set({ results: [] }),
    }),
    { name: 'test-reactions.history' },
  ),
);

export interface HistoryStats {
  readonly count: number;
  readonly average: number | null;
  readonly best: number | null;
  readonly worst: number | null;
  readonly hits: number;
}

export const computeStats = (results: readonly AttemptResult[]): HistoryStats => {
  // Se miden todos los intentos con frames: los aciertos y tambien los
  // tardios, que guardan los frames consumidos.
  const measured = results.filter((item) => item.frames !== null);
  const hits = results.filter((item) => item.status === 'ok').length;
  if (measured.length === 0) {
    return { count: results.length, average: null, best: null, worst: null, hits };
  }
  const frames = measured.map((item) => item.frames as number);
  const total = frames.reduce((sum, value) => sum + value, 0);
  return {
    count: results.length,
    average: total / frames.length,
    best: Math.min(...frames),
    worst: Math.max(...frames),
    hits,
  };
};
