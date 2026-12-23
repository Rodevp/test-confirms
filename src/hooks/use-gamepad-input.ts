import { useEffect } from 'react';
import { useBufferStore } from '../states/buffer-inputs';
import type { Dir, NrsButton } from '../utils/types';

const DEADZONE = 0.45;

/** Botones de mando estandar: 0=A/Cross 1=B/Circle 2=X/Square 3=Y/Triangle */
const PAD_FACE_BUTTONS: Record<number, NrsButton> = {
  0: 3,
  1: 4,
  2: 1,
  3: 2,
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

const axisSign = (value: number): number => {
  if (value > DEADZONE) return 1;
  if (value < -DEADZONE) return -1;
  return 0;
};

export function useGamepadInput(): void {
  useEffect(() => {
    let rafId = 0;
    let current: Dir | null = null;
    let previousButtons: boolean[] = [];

    const loop = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((item) => item !== null && item.connected);

      if (pad) {
        pad.buttons.forEach((button, index) => {
          const pressed = button.pressed || button.value > 0.5;
          const wasPressed = previousButtons[index] ?? false;
          previousButtons[index] = pressed;
          if (!pressed || wasPressed) return;
          const face = PAD_FACE_BUTTONS[index];
          if (face) useBufferStore.getState().pushButton(face);
        });

        const stickX = axisSign(pad.axes[0] ?? 0);
        const stickY = axisSign(pad.axes[1] ?? 0);
        const dpadUp = pad.buttons[12]?.pressed ?? false;
        const dpadDown = pad.buttons[13]?.pressed ?? false;
        const dpadLeft = pad.buttons[14]?.pressed ?? false;
        const dpadRight = pad.buttons[15]?.pressed ?? false;

        const next = composeDir(
          dpadUp || stickY < 0,
          dpadDown || stickY > 0,
          dpadLeft || stickX < 0,
          dpadRight || stickX > 0,
        );

        if (next !== current) {
          current = next;
          if (next) useBufferStore.getState().pushDir(next);
        }
      } else {
        current = null;
        previousButtons = [];
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => window.cancelAnimationFrame(rafId);
  }, []);
}
