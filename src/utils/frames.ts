export const FPS = 60;

export const MS_PER_FRAME = 1000 / FPS;

export const toFrames = (ms: number): number => ms / MS_PER_FRAME;

export const formatFrames = (frames: number): string => frames.toFixed(1);
