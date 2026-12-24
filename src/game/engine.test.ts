import { afterEach, beforeEach, describe, expect, it, vi, type FakeTimersConfig } from 'vitest';
import { buildAttempt, SIGNAL_MIN_DELAY_MS } from './attempt';
import { matchesDir } from './matching';
import { CLASSIC_COMMANDS } from '../utils/commands';
import { useBufferStore } from '../states/buffer-inputs';
import { useGameStore, COLOR_CYCLE_MS } from '../states/game-store';
import { computeStats, useHistoryStore } from '../states/history-store';
import { useSettingsStore } from '../states/settings-store';
import { HIT_COLOR } from '../utils/colors';
import type { Dir, NrsButton, Step } from '../utils/types';

const pressDir = (dir: Dir) => useBufferStore.getState().pushDir(dir);
const pressButton = (button: 1 | 2 | 3 | 4) => useBufferStore.getState().pushButton(button);

const dirStep = (dir: Dir): Step => ({ type: 'dir', dir });
const buttonStep = (button: 1 | 2 | 3 | 4): Step => ({ type: 'button', button });

const attemptState = () => useGameStore.getState().attempt;
const results = () => useGameStore.getState().results;

const fakeTimers: FakeTimersConfig = {
  toFake: [
    'setTimeout',
    'clearTimeout',
    'setInterval',
    'clearInterval',
    'setImmediate',
    'clearImmediate',
    'Date',
    'performance',
    'requestAnimationFrame',
    'cancelAnimationFrame',
  ],
};

describe('matchesDir', () => {
  it('encuentra la direccion exacta', () => {
    expect(matchesDir('right', 'right', 'down')).toBe(true);
  });

  it('acepta el barrido desde la otra componente de la diagonal', () => {
    expect(matchesDir('down', 'downRight', 'right')).toBe(true);
  });

  it('acepta la diagonal construida en dos golpes', () => {
    expect(matchesDir('downRight', 'right', 'down')).toBe(true);
  });

  it('no acepta direcciones sin relacion', () => {
    expect(matchesDir('down', 'left', null)).toBe(false);
    expect(matchesDir('down', undefined, null)).toBe(false);
  });
});

describe('motor de intentos', () => {
  beforeEach(() => {
    vi.useFakeTimers(fakeTimers);
    useHistoryStore.setState({ results: [] });
    useSettingsStore.setState({ mode: 'classic', difficulty: 'normal', totalAttempts: 10 });
    useBufferStore.getState().clear();
  });

  afterEach(() => {
    useGameStore.getState().stopSession();
    vi.useRealTimers();
  });

  const startClassic = (buffer: Step[] = [dirStep('down'), dirStep('downRight'), dirStep('right')]) => {
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('classic', 'normal', 1, {
        commandId: 'haduken',
        confirmButton: 1,
        buffer,
        signalDelayMs: 500,
        windowFrames: 20,
      }),
    });
  };

  it('empieza en espera: un boton 1 o 2 arranca el intento', () => {
    startClassic();
    expect(attemptState()?.phase).toBe('ready');

    pressButton(1);
    expect(attemptState()?.phase).toBe('buffer');
  });

  it('clasico: los botones 3 y 4 no estan activos', () => {
    startClassic();

    pressButton(3);
    expect(attemptState()?.phase).toBe('ready');

    pressButton(1);
    expect(attemptState()?.phase).toBe('buffer');
  });

  it('clasico: shoryuken, haduken, tatsu y super arrancan con un boton', () => {
    for (const commandId of ['shoryuken', 'haduken', 'tatsu', 'super']) {
      const attempt = buildAttempt('classic', 'normal', 1, { commandId });
      expect(attempt.needsStartButton).toBe(true);
    }
  });

  it('clasico: 360, media luna y super arrancan con el movimiento', () => {
    for (const commandId of ['360', 'media-luna']) {
      const attempt = buildAttempt('classic', 'normal', 1, { commandId });
      expect(attempt.needsStartButton).toBe(false);
    }
  });

  it('clasico: en 360 y media luna un boton no arranca el intento', () => {
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('classic', 'normal', 1, {
        commandId: 'media-luna',
        confirmButton: 2,
        signalDelayMs: 500,
        windowFrames: 20,
      }),
    });

    pressButton(1);
    expect(attemptState()?.phase).toBe('ready');
  });

  it('clasico: la primera direccion del movimiento inicia el intento', () => {
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('classic', 'normal', 1, {
        commandId: 'media-luna',
        confirmButton: 2,
        signalDelayMs: 500,
        windowFrames: 20,
      }),
    });

    pressDir('left');
    expect(attemptState()?.phase).toBe('buffer');
    expect(attemptState()?.progress).toBe(1);

    pressDir('downLeft');
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    expect(attemptState()?.phase).toBe('waiting');

    vi.advanceTimersByTime(500);
    expect(attemptState()?.phase).toBe('timed');

    pressButton(2);
    expect(results()[0].status).toBe('ok');
  });

  it('clasico: prepara, recibe la senal azul y confirma con los frames medidos', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    expect(attemptState()?.phase).toBe('waiting');

    vi.advanceTimersByTime(500);
    expect(attemptState()?.phase).toBe('timed');

    vi.advanceTimersByTime(100);
    pressButton(1);

    const result = results()[0];
    expect(result.status).toBe('ok');
    expect(result.frames).toBeCloseTo(6, 1);
  });

  it('clasico: solo los botones 1 y 2 estan activos', () => {
    useGameStore.getState().startSession();
    const confirms = new Set<number>();
    for (let index = 0; index < 60; index += 1) {
      const attempt = buildAttempt('classic', 'normal', index + 1, { commandId: 'haduken' });
      attempt.confirm.forEach((step) => {
        if (step.type === 'button') confirms.add(step.button);
      });
    }
    expect([...confirms].sort()).toEqual([1, 2]);
  });

  it('la senal azul sale en random aunque la cadena no este completa', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('nrs', 'normal', 1, {
        commandId: 'df',
        buffer: [buttonStep(1), buttonStep(3)],
        confirm: [dirStep('down'), dirStep('right'), buttonStep(2)],
        signalDelayMs: 100,
        windowFrames: 20,
      }),
    });

    pressButton(4);
    pressButton(1);
    expect(attemptState()?.phase).toBe('buffer');
    expect(attemptState()?.progress).toBe(1);

    // La senal no espera a que termine la cadena
    vi.advanceTimersByTime(100);
    expect(attemptState()?.phase).toBe('timed');
    expect(useGameStore.getState().boxColor).toBe(HIT_COLOR);

    // Se puede confirmar igual: lo que cuenta es el ultimo input
    vi.advanceTimersByTime(30);
    pressDir('down');
    pressDir('right');
    pressButton(2);

    expect(results()[0].status).toBe('ok');
  });

  it('la senal azul no sale antes de un segundo, para dar tiempo a leer la cadena', () => {
    for (let index = 0; index < 30; index += 1) {
      const nrs = buildAttempt('nrs', 'normal', index + 1);
      const classic = buildAttempt('classic', 'normal', index + 1);
      expect(nrs.signalDelayMs).toBeGreaterThanOrEqual(SIGNAL_MIN_DELAY_MS);
      expect(classic.signalDelayMs).toBeGreaterThanOrEqual(SIGNAL_MIN_DELAY_MS);
      expect(nrs.signalDelayMs).toBeLessThan(SIGNAL_MIN_DELAY_MS + 750);
      expect(classic.signalDelayMs).toBeLessThan(SIGNAL_MIN_DELAY_MS + 800);
    }
  });

  it('la senal espera el segundo minimo con los colores cambiando', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();

    pressButton(1);
    expect(attemptState()?.phase).toBe('buffer');

    vi.advanceTimersByTime(999);
    expect(attemptState()?.phase).toBe('buffer');
    expect(useGameStore.getState().boxColor).not.toBe(HIT_COLOR);

    // El azul aparece en random, pero nunca antes del segundo minimo
    let elapsed = 1000;
    while (attemptState()?.phase !== 'timed' && elapsed < 3000) {
      vi.advanceTimersByTime(50);
      elapsed += 50;
    }

    expect(attemptState()?.phase).toBe('timed');
    expect(elapsed).toBeGreaterThanOrEqual(SIGNAL_MIN_DELAY_MS);
    expect(useGameStore.getState().boxColor).toBe(HIT_COLOR);
  });

  it('clasico: pulsar el golpe antes de la senal falla como pronto', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    expect(attemptState()?.phase).toBe('waiting');

    pressButton(1);
    expect(results()[0].status).toBe('pronto');
  });

  it('clasico: si se acaba la ventana el intento es tarde y guarda los frames', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    expect(attemptState()?.phase).toBe('timed');

    vi.advanceTimersByTime(20 * 16.67 + 60 + 1100);
    const result = results()[0];
    expect(result.status).toBe('tarde');
    expect(result.frames).not.toBeNull();
    expect(result.frames as number).toBeGreaterThan(20);
  });

  it('clasico: pulsar el golpe durante el movimiento tambien es pronto', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressButton(2);

    expect(results()[0].status).toBe('pronto');
  });

  it('nrs: los frames se miden en la ultima pulsacion, el resto de la secuencia es buffer', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('nrs', 'normal', 1, {
        commandId: 'db',
        confirm: [buttonStep(2)],
        buffer: [buttonStep(1), buttonStep(3)],
        signalDelayMs: 100,
        windowFrames: 20,
      }),
    });

    pressButton(4);
    pressButton(1);
    pressButton(3);
    expect(attemptState()?.phase).toBe('waiting');

    vi.advanceTimersByTime(100);
    expect(attemptState()?.phase).toBe('timed');

    vi.advanceTimersByTime(50);
    pressButton(2);

    const result = results()[0];
    expect(result.status).toBe('ok');
    expect(result.frames).toBeCloseTo(3, 1);
  });

  it('nrs: acepta secuencias mixtas de botones y direcciones', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('nrs', 'normal', 1, {
        commandId: 'bf',
        confirm: [buttonStep(3)],
        buffer: [buttonStep(2), dirStep('left'), dirStep('right')],
        signalDelayMs: 100,
        windowFrames: 20,
      }),
    });

    pressButton(4);
    pressButton(2);
    pressDir('left');
    pressDir('right');
    expect(attemptState()?.phase).toBe('waiting');

    vi.advanceTimersByTime(100);
    pressButton(3);

    expect(results()[0].status).toBe('ok');
  });

  it('nrs: equivocarse en la secuencia la reinicia', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('nrs', 'normal', 1, {
        commandId: 'db',
        confirm: [buttonStep(2)],
        buffer: [buttonStep(1), buttonStep(3)],
        signalDelayMs: 100,
        windowFrames: 20,
      }),
    });

    pressButton(4);
    pressButton(1);
    expect(attemptState()?.progress).toBe(1);

    pressButton(2);
    expect(attemptState()?.progress).toBe(0);

    pressButton(1);
    pressButton(3);
    expect(attemptState()?.phase).toBe('waiting');
  });

  it('nrs: las secuencias son de 2 a 4 inputs y la confirmacion de 2 o 3', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    const buffers = new Set<number>();
    const confirms = new Set<number>();
    for (let index = 0; index < 80; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      buffers.add(attempt.buffer.length);
      confirms.add(attempt.confirm.length);
    }
    expect(Math.min(...buffers)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...buffers)).toBeLessThanOrEqual(4);
    expect(Math.min(...confirms)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...confirms)).toBeLessThanOrEqual(3);
  });

  it('nrs: las direcciones son atras, adelante y abajo, nunca arriba', () => {
    for (let index = 0; index < 200; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      [...attempt.buffer, ...attempt.confirm].forEach((step) => {
        if (step.type === 'dir') expect(step.dir).not.toBe('up');
      });
    }
  });

  it('nrs: un abajo nunca va justo antes de un boton', () => {
    for (let index = 0; index < 200; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      attempt.buffer.forEach((step, position) => {
        if (step.type === 'dir' && step.dir === 'down') {
          const next = attempt.buffer[position + 1];
          if (next) expect(next.type).not.toBe('button');
        }
      });
    }
  });

  it('nrs: el abajo solo aparece en la confirmacion, nunca suelto', () => {
    for (let index = 0; index < 300; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      attempt.buffer.forEach((step) => {
        if (step.type === 'dir') expect(step.dir).not.toBe('down');
      });
    }
  });

  it('nrs: los comandos son cadenas de dos direcciones o el doble golpe', () => {
    const ids = new Set<string>();
    for (let index = 0; index < 200; index += 1) {
      ids.add(buildAttempt('nrs', 'normal', index + 1).commandId);
    }
    expect([...ids].sort()).toEqual(['bf', 'db', 'df', 'hit']);
  });

  it('nrs: la confirmacion siempre es una cadena', () => {
    let motions = 0;
    let doubles = 0;
    for (let index = 0; index < 200; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      const dirs = attempt.confirm.filter((step) => step.type === 'dir');
      const buttons = attempt.confirm.filter((step) => step.type === 'button');

      if (dirs.length === 2 && buttons.length === 1) {
        motions += 1;
        expect(attempt.confirm[attempt.confirm.length - 1].type).toBe('button');
      } else if (dirs.length === 0 && buttons.length === 2) {
        doubles += 1;
        const first = (buttons[0] as { button: NrsButton }).button;
        const second = (buttons[1] as { button: NrsButton }).button;
        expect(first).not.toBe(second);
      } else {
        throw new Error('la confirmacion de NRS tiene que ser una cadena');
      }
    }
    expect(motions).toBeGreaterThan(0);
    expect(doubles).toBeGreaterThan(0);
  });

  it('nrs: el doble golpe son dos botones distintos', () => {
    let found = false;
    for (let index = 0; index < 80 && !found; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      if (attempt.commandId !== 'hit') continue;
      found = true;
      expect(attempt.confirm.length).toBe(2);
      expect(attempt.confirm.every((step) => step.type === 'button')).toBe(true);
    }
    expect(found).toBe(true);
  });

  it('nrs: la secuencia son golpes, con como mucho una direccion al principio', () => {
    for (let index = 0; index < 300; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      const dirs = attempt.buffer.filter((step) => step.type === 'dir');
      const buttons = attempt.buffer.filter((step) => step.type === 'button');

      // Nunca solo direcciones: siempre hay al menos un golpe
      expect(buttons.length).toBeGreaterThan(0);
      // Como mucho una direccion en la cadena
      expect(dirs.length).toBeLessThanOrEqual(1);
      // Si hay direccion, va al principio y no es abajo
      if (dirs.length === 1) {
        expect(attempt.buffer[0].type).toBe('dir');
        expect((attempt.buffer[0] as { dir: Dir }).dir).not.toBe('down');
      }
    }
  });

  it('nrs: la cadena termina siempre en boton, nunca en direccion', () => {
    for (let index = 0; index < 300; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      const last = attempt.buffer[attempt.buffer.length - 1];
      expect(last.type).toBe('button');
      const lastConfirm = attempt.confirm[attempt.confirm.length - 1];
      expect(lastConfirm.type).toBe('button');
    }
  });

  it('nrs: el mismo boton no se repite tres veces seguidas', () => {
    for (let index = 0; index < 300; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      for (let position = 2; position < attempt.buffer.length; position += 1) {
        const first = attempt.buffer[position - 2];
        const second = attempt.buffer[position - 1];
        const third = attempt.buffer[position];
        if (first.type === 'button' && second.type === 'button' && third.type === 'button') {
          const allSame = first.button === second.button && second.button === third.button;
          expect(allSame).toBe(false);
        }
      }
    }
  });

  it('nrs: las secuencias mezclan botones y direcciones', () => {
    let withButton = 0;
    let withDir = 0;
    for (let index = 0; index < 40; index += 1) {
      const attempt = buildAttempt('nrs', 'normal', index + 1);
      if (attempt.buffer.some((step) => step.type === 'button')) withButton += 1;
      if (attempt.buffer.some((step) => step.type === 'dir')) withDir += 1;
    }
    expect(withButton).toBeGreaterThan(0);
    expect(withDir).toBeGreaterThan(0);
  });

  it('nrs: la confirmacion es la cadena del comando mas el golpe', () => {
    const attempt = buildAttempt('nrs', 'normal', 1, { commandId: 'db', confirmButton: 3 });
    const dirs = attempt.confirm
      .filter((step) => step.type === 'dir')
      .map((step) => (step as { dir: Dir }).dir);
    expect(dirs).toEqual(['down', 'left']);
    expect(attempt.confirm[attempt.confirm.length - 1]).toEqual({ type: 'button', button: 3 });
  });

  it('nrs: el comando se confirma con la cadena + golpe y se mide en la ultima pulsacion', () => {
    useSettingsStore.setState({ mode: 'nrs' });
    useGameStore.getState().startSession();
    useGameStore.setState({
      attempt: buildAttempt('nrs', 'normal', 1, {
        commandId: 'db',
        buffer: [buttonStep(1), buttonStep(3)],
        confirm: [dirStep('down'), dirStep('left'), buttonStep(2)],
        signalDelayMs: 100,
        windowFrames: 20,
      }),
    });

    pressButton(4);
    pressButton(1);
    pressButton(3);
    expect(attemptState()?.phase).toBe('waiting');

    vi.advanceTimersByTime(100);
    expect(attemptState()?.phase).toBe('timed');

    vi.advanceTimersByTime(50);
    pressDir('down');
    expect(attemptState()?.confirmProgress).toBe(1);

    pressDir('left');
    expect(attemptState()?.confirmProgress).toBe(2);

    pressButton(2);
    const result = results()[0];
    expect(result.status).toBe('ok');
    expect(result.frames).toBeCloseTo(3, 1);
  });

  it('una pulsacion tardia se guarda con los frames de esa pulsacion', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    vi.advanceTimersByTime(20 * 16.67 + 60);
    vi.advanceTimersByTime(300);

    pressButton(1);

    const result = results()[0];
    expect(result.status).toBe('tarde');
    expect(result.frames).not.toBeNull();
    expect(result.frames as number).toBeGreaterThan(20);
  });

  it('los intentos tardios cuentan en el promedio, el mejor y el peor', () => {
    startClassic();

    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    vi.advanceTimersByTime(20 * 16.67 + 60 + 1100);

    const stats = computeStats(results());
    expect(stats.average).not.toBeNull();
    expect(stats.best).not.toBeNull();
    expect(stats.worst).toBeGreaterThanOrEqual(stats.best as number);
    expect(stats.worst).toBeGreaterThan(20);
  });

  it('el comando mostrado corresponde a los pasos del buffer', () => {
    for (let index = 0; index < 30; index += 1) {
      const attempt = buildAttempt('classic', 'normal', index + 1);
      const command = CLASSIC_COMMANDS.find((item) => item.id === attempt.commandId);
      expect(command).toBeDefined();
      const expected = (command?.steps ?? [])
        .filter((step) => step.type === 'dir')
        .map((step) => (step as { dir: Dir }).dir);
      expect(attempt.buffer.map((step) => (step.type === 'dir' ? step.dir : null))).toEqual(
        expected,
      );
    }
  });

  it('el cuadro es lo unico que cambia de color y el azul es la senal de hit', () => {
    startClassic();
    expect(useGameStore.getState().boxColor).toBeNull();

    pressButton(1);
    vi.advanceTimersByTime(300);
    const noise = useGameStore.getState().boxColor;
    expect(noise).not.toBeNull();
    expect(noise).not.toBe(HIT_COLOR);

    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    expect(attemptState()?.phase).toBe('timed');
    expect(useGameStore.getState().boxColor).toBe(HIT_COLOR);
  });

  it('el color del cuadro cambia mas rapido a mayor dificultad', () => {
    expect(COLOR_CYCLE_MS.normal).toBeGreaterThan(COLOR_CYCLE_MS.competitivo);
    expect(COLOR_CYCLE_MS.competitivo).toBeGreaterThan(COLOR_CYCLE_MS.experto);
  });

  it('el cuadro vuelve a neutro cuando el intento termina', () => {
    startClassic();
    pressButton(1);
    vi.advanceTimersByTime(300);
    expect(useGameStore.getState().boxColor).not.toBeNull();

    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    vi.advanceTimersByTime(100);
    pressButton(1);

    expect(useGameStore.getState().boxColor).toBeNull();
  });

  it('guarda el historial con promedio, peor y mejor', () => {
    startClassic();
    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    vi.advanceTimersByTime(50);
    pressButton(1);

    useGameStore.getState().restartSession();
    startClassic();
    pressButton(1);
    pressDir('down');
    pressDir('downRight');
    pressDir('right');
    vi.advanceTimersByTime(500);
    vi.advanceTimersByTime(150);
    pressButton(1);

    const history = useHistoryStore.getState().results;
    expect(history.length).toBe(2);
    expect(history[0].frames).toBeGreaterThan(history[1].frames as number);
  });
});
