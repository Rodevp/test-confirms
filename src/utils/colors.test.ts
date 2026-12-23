import { describe, expect, it } from 'vitest';
import { DISTRACTION_COLORS, HIT_COLOR, pickRandomColor } from './colors';

type Rgb = { r: number; g: number; b: number };

const parseHex = (hex: string): Rgb => {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.substring(0, 2), 16),
    g: parseInt(value.substring(2, 4), 16),
    b: parseInt(value.substring(4, 6), 16),
  };
};

/** Hue en grados (0-360) de un color RGB */
const hueOf = ({ r, g, b }: Rgb): number => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 0;
  if (max === r) return 60 * (((g - b) / delta) % 6);
  if (max === g) return 60 * ((b - r) / delta + 2);
  return 60 * ((r - g) / delta + 4);
};

/** Distancia euclidea entre dos colores RGB */
const distanceOf = (a: Rgb, b: Rgb): number =>
  Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);

const hues = DISTRACTION_COLORS.map((color) => hueOf(parseHex(color)));

describe('paleta del cuadro de señal', () => {
  it('el azul del hit es unico: ningun color de ruido es ese azul', () => {
    expect(DISTRACTION_COLORS).not.toContain(HIT_COLOR);
  });

  it('los colores de ruido son todos distintos entre si', () => {
    expect(new Set(DISTRACTION_COLORS).size).toBe(DISTRACTION_COLORS.length);
  });

  it('todos los colores de ruido estan en la misma gama fria', () => {
    for (const hue of hues) {
      expect(hue).toBeGreaterThanOrEqual(170);
      expect(hue).toBeLessThanOrEqual(300);
    }
  });

  it('la gama es parecida pero no identica: el matiz no se sale del rango', () => {
    const spread = Math.max(...hues) - Math.min(...hues);
    expect(spread).toBeLessThanOrEqual(110);
    expect(spread).toBeGreaterThan(40);
  });

  it('el ruido siempre es distinguible del azul del hit', () => {
    const hit = parseHex(HIT_COLOR);
    for (const color of DISTRACTION_COLORS) {
      expect(distanceOf(parseHex(color), hit)).toBeGreaterThanOrEqual(40);
    }
  });

  it('ningun par de colores de ruido es tan parecido que se confundan', () => {
    for (let index = 0; index < DISTRACTION_COLORS.length; index += 1) {
      for (let other = index + 1; other < DISTRACTION_COLORS.length; other += 1) {
        const distance = distanceOf(
          parseHex(DISTRACTION_COLORS[index]),
          parseHex(DISTRACTION_COLORS[other]),
        );
        expect(distance).toBeGreaterThanOrEqual(24);
      }
    }
  });

  it('pickRandomColor solo devuelve colores de la paleta de ruido', () => {
    for (let index = 0; index < 60; index += 1) {
      expect(DISTRACTION_COLORS).toContain(pickRandomColor());
    }
  });
});
