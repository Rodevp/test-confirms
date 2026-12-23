import type { Dir } from '../utils/types';

export interface DirEvent {
  readonly dir: Dir;
  readonly at: number;
}

const CARDINALS: Dir[] = ['up', 'down', 'left', 'right'];

const DIAGONAL_COMPONENTS: Record<string, readonly [Dir, Dir]> = {
  upLeft: ['up', 'left'],
  upRight: ['up', 'right'],
  downLeft: ['down', 'left'],
  downRight: ['down', 'right'],
};

export const isCardinal = (dir: Dir): boolean => CARDINALS.includes(dir);

export const isDiagonal = (dir: Dir): boolean => dir in DIAGONAL_COMPONENTS;

export const componentsOf = (dir: Dir): readonly [Dir, Dir] | null =>
  DIAGONAL_COMPONENTS[dir] ?? null;

export const otherComponent = (diagonal: Dir, component: Dir): Dir | null => {
  const components = componentsOf(diagonal);
  if (!components) return null;
  if (components[0] === component) return components[1];
  if (components[1] === component) return components[0];
  return null;
};

/**
 * El evento de direccion mas reciente satisface el paso esperado:
 * - coincidencia exacta
 * - barrido desde la otra componente de una diagonal (stick que pasa por el diagonal)
 * - diagonal construida en dos golpes (componentes seguidas)
 */
export const matchesDir = (
  expected: Dir,
  event: Dir | undefined,
  previous: Dir | null,
): boolean => {
  if (!event) return false;
  if (event === expected) return true;

  if (isCardinal(expected) && isDiagonal(event)) {
    const sibling = otherComponent(event, expected);
    if (sibling !== null && previous === sibling) return true;
  }

  if (isDiagonal(expected) && isCardinal(event)) {
    const components = componentsOf(expected);
    if (components && components.includes(event)) {
      const sibling = components.find((item) => item !== event) ?? null;
      if (sibling !== null && previous === sibling) return true;
    }
  }

  return false;
};
