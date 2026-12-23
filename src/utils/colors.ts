/** Azul normal: unico color que significa "hit / pulsa ahora" */
export const HIT_COLOR = '#1e88e5';

export const HIT_COLOR_SOFT = 'rgba(30, 136, 229, 0.18)';

/**
 * Colores de ruido del cuadro central. Nunca azules: el azul esta
 * reservado exclusivamente para la senal de hit.
 */
export const DISTRACTION_COLORS = [
  '#e53935',
  '#43a047',
  '#f9a825',
  '#8e24aa',
  '#d81b60',
  '#fb8c00',
  '#6d4c41',
];

export const NEUTRAL_COLOR = '#2b3448';

export const pickRandomColor = (): string =>
  DISTRACTION_COLORS[Math.floor(Math.random() * DISTRACTION_COLORS.length)];

export const withAlpha = (hex: string, alpha: number): string => {
  const value = hex.replace('#', '');
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** Mezcla el color de fondo del cuadro con la base del panel */
export const mixPanel = (color: string, ratio: number): string =>
  `color-mix(in srgb, var(--panel) ${Math.round((1 - ratio) * 100)}%, ${color} ${Math.round(
    ratio * 100,
  )}%)`;

/** Mezcla el borde del cuadro con la base de la linea */
export const mixLine = (color: string, ratio: number): string =>
  `color-mix(in srgb, var(--line) ${Math.round((1 - ratio) * 100)}%, ${color} ${Math.round(
    ratio * 100,
  )}%)`;
