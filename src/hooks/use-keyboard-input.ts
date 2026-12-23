import { useEffect } from 'react';
import { useBufferStore } from '../states/buffer-inputs';
import type { Dir, NrsButton } from '../utils/types';

const ARROW_KEYS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

const DIGIT_BUTTONS: Record<string, NrsButton> = {
  Digit1: 1,
  Digit2: 2,
  Digit3: 3,
  Digit4: 4,
  Numpad1: 1,
  Numpad2: 2,
  Numpad3: 3,
  Numpad4: 4,
};

const composeDir = (up: boolean, down: boolean, left: boolean, right: boolean): Dir | null => {
  const vertical = down ? 'down' : up ? 'up' : null;
  const horizontal = right ? 'right' : left ? 'left' : null;
  if (vertical && horizontal) {
    if (vertical === 'down') return horizontal === 'left' ? 'downLeft' : 'downRight';
    return horizontal === 'left' ? 'upLeft' : 'upRight';
  }
  return vertical ?? horizontal;
};

export function useKeyboardInput(): void {
  useEffect(() => {
    const held = new Set<Dir>();
    let current: Dir | null = null;

    const sync = () => {
      const next = composeDir(
        held.has('up'),
        held.has('down'),
        held.has('left'),
        held.has('right'),
      );
      if (next === current) return;
      current = next;
      if (next) useBufferStore.getState().pushDir(next);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const arrow = ARROW_KEYS[event.key];
      if (arrow) {
        event.preventDefault();
        if (held.has(arrow)) return;
        held.add(arrow);
        sync();
        return;
      }

      const button = DIGIT_BUTTONS[event.code];
      if (button && !event.repeat) {
        event.preventDefault();
        useBufferStore.getState().pushButton(button);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const arrow = ARROW_KEYS[event.key];
      if (!arrow) return;
      event.preventDefault();
      held.delete(arrow);
      sync();
    };

    const onBlur = () => {
      held.clear();
      current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
