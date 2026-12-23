import { create } from 'zustand';
import { toFrames } from '../utils/frames';
import type { Difficulty } from '../utils/difficulty';
import type { AttemptStatus, Dir, Mode, NrsButton } from '../utils/types';
import { buildAttempt, type Attempt } from '../game/attempt';
import { matchesDir, type DirEvent } from '../game/matching';
import { HIT_COLOR, pickRandomColor } from '../utils/colors';
import { useBufferStore, type BufferedInput } from './buffer-inputs';
import { useHistoryStore, type AttemptResult } from './history-store';
import { useSettingsStore } from './settings-store';

export type { Attempt, CommandChip } from '../game/attempt';

export interface SessionInfo {
  readonly mode: Mode;
  readonly difficulty: Difficulty;
  readonly total: number;
  readonly attemptNumber: number;
}

interface GameState {
  session: SessionInfo | null;
  attempt: Attempt | null;
  results: AttemptResult[];
  elapsedFrames: number;
  running: boolean;
  /** Color actual del cuadro central: null cuando esta neutro */
  boxColor: string | null;
  startSession: () => void;
  stopSession: () => void;
  restartSession: () => void;
}

const BUFFER_TIMEOUT_MS = 15000;
const NEXT_ATTEMPT_DELAY_MS = 1500;

/** Ritmo con el que el cuadro va cambiando de color (ms por cambio) */
export const COLOR_CYCLE_MS: Record<Difficulty, number> = {
  normal: 135,
  competitivo: 85,
  experto: 55,
};

let dirEvents: DirEvent[] = [];
let lastConsumedDir: Dir | null = null;
let signalTimer = 0;
let nextTimer = 0;
let attemptTimer = 0;
let colorTimer = 0;
let rafId = 0;

const stopColorCycling = () => {
  window.clearTimeout(colorTimer);
  colorTimer = 0;
};

const startColorCycling = (difficulty: Difficulty) => {
  stopColorCycling();
  const base = COLOR_CYCLE_MS[difficulty];
  const tick = () => {
    useGameStore.setState({ boxColor: pickRandomColor() });
    colorTimer = window.setTimeout(tick, base + Math.random() * base * 0.6);
  };
  tick();
};

const resetEngine = () => {
  dirEvents = [];
  lastConsumedDir = null;
  window.clearTimeout(signalTimer);
  window.clearTimeout(nextTimer);
  window.clearTimeout(attemptTimer);
  stopColorCycling();
  if (rafId) window.cancelAnimationFrame(rafId);
  rafId = 0;
  signalTimer = 0;
  nextTimer = 0;
  attemptTimer = 0;
};

const armSignal = () => {
  const attempt = useGameStore.getState().attempt;
  if (!attempt) return;
  signalTimer = window.setTimeout(() => {
    const current = useGameStore.getState().attempt;
    if (!current || current.phase !== 'waiting') return;
    stopColorCycling();
    useGameStore.setState({
      attempt: { ...current, phase: 'timed', signalAt: performance.now() },
      elapsedFrames: 0,
      boxColor: HIT_COLOR,
    });
    tick();
  }, attempt.signalDelayMs);
};

const tick = () => {
  const attempt = useGameStore.getState().attempt;
  if (!attempt || attempt.phase !== 'timed' || attempt.signalAt === null) {
    rafId = 0;
    return;
  }
  const elapsed = toFrames(performance.now() - attempt.signalAt);
  useGameStore.setState({ elapsedFrames: elapsed });
  if (elapsed > attempt.windowFrames) {
    finishAttempt('tarde', elapsed);
    return;
  }
  rafId = window.requestAnimationFrame(tick);
};

const finishAttempt = (status: AttemptStatus, frames: number | null) => {
  const state = useGameStore.getState();
  const attempt = state.attempt;
  const session = state.session;
  if (!attempt || !session) return;

  window.clearTimeout(signalTimer);
  window.clearTimeout(attemptTimer);
  stopColorCycling();
  if (rafId) window.cancelAnimationFrame(rafId);
  rafId = 0;

  const result: AttemptResult = {
    id: attempt.id,
    attemptNumber: attempt.attemptNumber,
    mode: attempt.mode,
    difficulty: session.difficulty,
    commandId: attempt.commandId,
    frames,
    status,
    windowFrames: attempt.windowFrames,
    at: Date.now(),
  };

  const results = [...state.results, result];
  useHistoryStore.getState().addResult(result);

  useGameStore.setState({
    attempt: { ...attempt, phase: 'done' },
    results,
    elapsedFrames: frames ?? 0,
    boxColor: null,
  });

  if (attempt.attemptNumber >= session.total) {
    useGameStore.setState({ running: false });
    return;
  }

  nextTimer = window.setTimeout(() => {
    launchAttempt();
  }, NEXT_ATTEMPT_DELAY_MS);
};

const advanceBuffer = (by = 1) => {
  const attempt = useGameStore.getState().attempt;
  if (!attempt) return;
  const progress = attempt.progress + by;
  const updated = { ...attempt, progress };
  useGameStore.setState({ attempt: updated });

  if (progress >= attempt.buffer.length) {
    useGameStore.setState({ attempt: { ...updated, phase: 'waiting' } });
    armSignal();
  }
};

const startBufferPhase = () => {
  const attempt = useGameStore.getState().attempt;
  const session = useGameStore.getState().session;
  if (!attempt) return;
  useGameStore.setState({ attempt: { ...attempt, phase: 'buffer' } });

  if (session) startColorCycling(session.difficulty);

  attemptTimer = window.setTimeout(() => {
    const current = useGameStore.getState().attempt;
    if (current && current.phase !== 'done') finishAttempt('sin-preparar', null);
  }, BUFFER_TIMEOUT_MS);

  if (attempt.buffer.length === 0) {
    useGameStore.setState({ attempt: { ...attempt, phase: 'waiting' } });
    armSignal();
  }
};

const handleDirInput = (input: BufferedInput) => {
  const attempt = useGameStore.getState().attempt;
  if (!attempt) return;
  if (attempt.phase !== 'buffer') return;

  const expected = attempt.buffer[attempt.progress];
  if (!expected || expected.type !== 'dir') return;

  const event = dirEvents[dirEvents.length - 1];
  if (matchesDir(expected.dir, event?.dir, lastConsumedDir)) {
    useBufferStore.getState().markUsed(input.id);
    lastConsumedDir = event?.dir ?? null;
    advanceBuffer();
    return;
  }

  const next = attempt.buffer[attempt.progress + 1];
  if (next && next.type === 'dir' && matchesDir(next.dir, event?.dir, lastConsumedDir)) {
    useBufferStore.getState().markUsed(input.id);
    lastConsumedDir = event?.dir ?? null;
    advanceBuffer(2);
  }
};

const handleButtonInput = (input: BufferedInput) => {
  const attempt = useGameStore.getState().attempt;
  if (!attempt) return;
  const button = input.button as NrsButton;

  if (attempt.phase === 'ready') {
    startBufferPhase();
    return;
  }

  if (attempt.phase === 'buffer') {
    const expected = attempt.buffer[attempt.progress];
    if (!expected || expected.type !== 'button') return;
    if (expected.button !== button) {
      useGameStore.setState({ attempt: { ...attempt, progress: 0 } });
      return;
    }
    useBufferStore.getState().markUsed(input.id);
    advanceBuffer();
    return;
  }

  if (attempt.phase === 'waiting') {
    if (button === attempt.confirm) finishAttempt('pronto', null);
    return;
  }

  if (attempt.phase === 'timed') {
    if (button !== attempt.confirm) return;
    useBufferStore.getState().markUsed(input.id);
    const elapsed = attempt.signalAt === null ? 0 : toFrames(input.at - attempt.signalAt);
    finishAttempt('ok', elapsed);
  }
};

const handleInput = (input: BufferedInput) => {
  const state = useGameStore.getState();
  const attempt = state.attempt;
  if (!state.running || !attempt || attempt.phase === 'done') return;

  if (input.kind === 'dir' && input.dir) {
    dirEvents.push({ dir: input.dir, at: input.at });
    if (dirEvents.length > 24) dirEvents.shift();
    handleDirInput(input);
    return;
  }

  if (input.kind === 'button' && input.button) {
    handleButtonInput(input);
  }
};

useBufferStore.subscribe((state, previousState) => {
  const last = state.items[state.items.length - 1];
  const previousLast = previousState.items[previousState.items.length - 1];
  if (!last || last.id === previousLast?.id) return;
  handleInput(last);
});

const launchAttempt = () => {
  const state = useGameStore.getState();
  const session = state.session;
  if (!session) return;

  resetEngine();
  useBufferStore.getState().clear();

  const attempt = buildAttempt(session.mode, session.difficulty, session.attemptNumber);
  useGameStore.setState({
    attempt,
    elapsedFrames: 0,
    boxColor: null,
    session: { ...session, attemptNumber: session.attemptNumber + 1 },
  });
};

export const useGameStore = create<GameState>((set) => ({
  session: null,
  attempt: null,
  results: [],
  elapsedFrames: 0,
  running: false,
  boxColor: null,

  startSession: () => {
    const { mode, difficulty, totalAttempts } = useSettingsStore.getState();
    resetEngine();
    useBufferStore.getState().clear();
    set({
      session: {
        mode,
        difficulty,
        total: totalAttempts,
        attemptNumber: 1,
      },
      results: [],
      attempt: null,
      elapsedFrames: 0,
      running: true,
      boxColor: null,
    });
    launchAttempt();
  },

  stopSession: () => {
    resetEngine();
    set({ running: false, session: null, attempt: null, elapsedFrames: 0, boxColor: null });
  },

  restartSession: () => {
    useGameStore.getState().startSession();
  },
}));
