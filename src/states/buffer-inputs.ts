import { create } from 'zustand';
import type { Dir, NrsButton } from '../utils/types';

export type BufferedKind = 'dir' | 'button';

export interface BufferedInput {
  readonly id: number;
  readonly kind: BufferedKind;
  readonly dir?: Dir;
  readonly button?: NrsButton;
  readonly at: number;
  readonly used: boolean;
}

const MAX_ITEMS = 24;

interface BufferState {
  items: BufferedInput[];
  pushDir: (dir: Dir) => void;
  pushButton: (button: NrsButton) => void;
  markUsed: (id: number) => void;
  clear: () => void;
}

let sequence = 1;

export const useBufferStore = create<BufferState>((set) => ({
  items: [],
  pushDir: (dir) =>
    set((state) => {
      const item: BufferedInput = {
        id: sequence++,
        kind: 'dir',
        dir,
        at: performance.now(),
        used: false,
      };
      return { items: [...state.items, item].slice(-MAX_ITEMS) };
    }),
  pushButton: (button) =>
    set((state) => {
      const item: BufferedInput = {
        id: sequence++,
        kind: 'button',
        button,
        at: performance.now(),
        used: false,
      };
      return { items: [...state.items, item].slice(-MAX_ITEMS) };
    }),
  markUsed: (id) =>
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, used: true } : item)),
    })),
  clear: () => set({ items: [] }),
}));
