export type Language = 'es' | 'en';

export const es = {
  'app.tag': 'fighter trainer',
  'app.menu': 'menú',
  'app.language': 'idioma',
  'app.theme': 'tema',

  'menu.title': 'test reactions',
  'menu.subtitle': 'entrena ejecución y reflejos con comandos de pelea',
  'menu.mode': 'modo de práctica',
  'menu.classic': 'clásico',
  'menu.classicDesc': 'shoryuken, haduken, tatsu, 360, media luna y super',
  'menu.nrs': 'nrs',
  'menu.nrsDesc': 'cadenas de 2 a 4 inputs y confirmación en cadena',
  'menu.difficulty': 'dificultad',
  'menu.attempts': 'intentos',
  'menu.start': 'comenzar',
  'menu.explained': 'explicado',

  'difficulty.normal': 'Normal',
  'difficulty.competitivo': 'Competitivo',
  'difficulty.experto': 'Experto',

  'game.attempt': 'intento',
  'game.mode': 'modo',
  'game.difficulty': 'dificultad',
  'game.frames': 'frames',
  'game.phase.ready': 'pulsa un botón',
  'game.phase.readyMotion': 'empieza el movimiento',
  'game.phase.buffer': 'preparación',
  'game.phase.waiting': 'espera la señal azul',
  'game.phase.timed': 'confirma ya',
  'game.phase.late': 'te pasaste',
  'game.phase.done': 'intento cerrado',

  'game.preparation': 'preparación (direcciones)',
  'game.sequence': 'secuencia (buffer)',
  'game.confirmation': 'confirmación (golpe)',
  'game.command': 'confirmación (cadena + golpe)',
  'game.commandTitle': 'comando',

  'game.signalTitle': 'cuadro de señal',
  'game.signalWatch': 'vigila el color',
  'game.signalHit': 'golpea ahora',
  'game.signalReady': 'a la espera',

  'game.readyTitle': 'pulsa cualquier botón para empezar',
  'game.readyTitle.classic': 'pulsa un botón (1 o 2) para empezar',
  'game.readyTitle.motion': 'empieza con el movimiento',
  'game.readyBody':
    'cuando el jugador presione cualquier botón de su mando aparecerá el comando y el cuadro de señal empezará a cambiar de color hasta que salga el azul',
  'game.readyBody.motion':
    'cuando el jugador empiece el movimiento del comando aparecerá la preparación y el cuadro de señal empezará a cambiar de color hasta que salga el azul',
  'game.readyNrs': 'comando o secuencia si es jugador de NRS',
  'game.readyClassic': 'el golpe se confirma con el botón 1 o 2',

  'game.hint.ready': 'presiona cualquier botón para empezar el intento',
  'game.hint.readyMotion': 'el movimiento inicia el intento: ejecuta las direcciones en orden',
  'game.hint.buffer': 'introduce la secuencia en orden: el resto queda en buffer',
  'game.hint.waiting': 'preparado: vigila el cuadro de señal, espera el azul',
  'game.hint.timed': 'señal azul en el cuadro: confirma dentro de la ventana',
  'game.hint.done': 'intento cerrado',

  'game.inputs': 'inputs presionados',
  'game.inputsEmpty': 'sin entradas',

  'results.title': 'historial',
  'results.attempts': 'intentos',
  'results.average': 'promedio',
  'results.best': 'mejor',
  'results.worst': 'peor',
  'results.session': 'tanda',
  'results.saved': 'guardado',
  'results.empty': 'sin intentos todavía',
  'results.status.pronto': 'PRONTO',
  'results.status.tarde': 'TARDE',
  'results.status.sin-preparar': 'SIN PREPARAR',

  'session.completed': 'sesión completada',
  'session.hits': 'aciertos',
  'session.noHits': 'sin aciertos',
  'session.framesWord': 'frames',

  'game.stop': 'parar',
  'game.restart': 'reiniciar tanda',
  'game.noSession': 'sin sesión activa',
  'game.noSessionDesc': 'arranca una tanda para medir tus reacciones',
  'game.backMenu': 'volver al menú',

  'rules.title': 'cómo funciona',
  'rules.close': 'cerrar',
  'rules.r1.title': 'el cuadro de señal va cambiando de color',
  'rules.r1.body':
    'El cuadro de señal va aparte de los comandos: los comandos se muestran neutros y lo único que cambia de color es ese cuadro, que va variando como las muchas cosas que pasan en una pelea. Los colores de ruido son de una gama fría parecida (cian, teal, azul profundo, índigo, violeta) pero nunca iguales entre sí, así que tienes que afinar el matiz. A mayor dificultad el color cambia más rápido.',
  'rules.r2.title': 'prepara la entrada (se puede bufferizar)',
  'rules.r2.body':
    'Antes de la señal azul ejecutas la parte bufferizada. En clásico, shoryuken, haduken, tatsu y super arrancan con un botón (1 o 2) y después el movimiento; 360 y media luna arrancan directamente con el movimiento, sin botón previo. En NRS es una cadena de 2 a 4 inputs: golpes, o una dirección (atrás o adelante) al principio seguida de golpes (por ejemplo 1 1 2 4, atrás 1 2 o 2 3). Nunca hay solo direcciones ni varias direcciones en la misma cadena, y la cadena siempre termina en botón; el mismo botón tampoco se repite tres veces seguidas. Puedes adelantarla, el juego la guarda. El azul sale en random en cuanto empiezas la cadena, sin esperar a que la termines: la cadena solo te ayuda a ejecutar, lo que mides es la confirmación. Tienes al menos un segundo para leer la cadena y bufferear, y durante esa espera los colores siguen cambiando; después el azul puede salir en cualquier momento.',
  'rules.r3.title': 'el azul normal es el hit',
  'rules.r3.body':
    'Cuando el cuadro de señal se pone azul normal empieza la ventana de confirmación. En NRS la confirmación siempre es una cadena: el movimiento de dos teclas más el golpe (por ejemplo ↓→ 1, ↓← 2 o ←→ 3) o el doble golpe (por ejemplo 2 3); nunca una dirección suelta ni un botón suelto. En clásico pulsas el botón de golpe (1 o 2). Arriba nunca sale y un abajo suelto nunca va justo antes de un botón. El azul nunca es relleno, solo el hit. El input que debes confirmar aparece en verde claro.',
  'rules.r4.title': 'se mide en frames',
  'rules.r4.body':
    'Los frames se cuentan desde la señal azul hasta la última pulsación de la confirmación: el resto de la secuencia es buffer y no penaliza. Si te pasas de la ventana se guardan los frames igual, en rojo, y también entran en el promedio, el peor (máximo) y el mejor (mínimo). Si disparas el especial antes del azul es PRONTO.',
  'rules.classicCommands': 'comandos clásicos',
  'rules.classicPattern.button': 'botón + movimiento + golpe',
  'rules.classicPattern.motion': 'movimiento + golpe',
  'rules.nrsCommands': 'comandos NRS',
  'rules.nrsDoubleHit': 'dos botones (por ejemplo 2 3)',
  'rules.window': 'ventana de confirmación',
  'rules.controls': 'controles',
  'rules.controls.dirs': 'flechas',
  'rules.controls.dirsBody': '8 direcciones (combina dos teclas para diagonales)',
  'rules.controls.buttons': '1 2 3 4',
  'rules.controls.buttonsBody': 'botones X, Y, A, B (en clásico solo 1 y 2)',
  'rules.controls.pad': 'mando',
  'rules.controls.padBody': 'cualquier mando estándar: PS5, Xbox o Hitbox',
  'rules.controls.stick': 'stick / cruceta',
  'rules.controls.stickBody': 'direcciones y botones de cara para los golpes',
  'rules.nrsNote':
    'en NRS la confirmación siempre es una cadena: movimiento de dos teclas (abajo adelante, abajo atrás, atrás adelante) más el golpe, o el doble golpe; en la preparación la única dirección posible es una sola (atrás o adelante) y va al principio, el abajo solo aparece dentro de las cadenas de la confirmación; los botones activos son 1, 2, 3 y 4, en clásico solo 1 y 2',

  'theme.dark': 'oscuro',
  'theme.light': 'claro',
  'lang.es': 'ES',
  'lang.en': 'EN',
} as const;

export type StringKey = keyof typeof es;

export const en: Record<StringKey, string> = {
  'app.tag': 'fighter trainer',
  'app.menu': 'menu',
  'app.language': 'language',
  'app.theme': 'theme',

  'menu.title': 'test reactions',
  'menu.subtitle': 'train execution and reflexes with fighting game commands',
  'menu.mode': 'practice mode',
  'menu.classic': 'classic',
  'menu.classicDesc': 'shoryuken, haduken, tatsu, 360, half moon and super',
  'menu.nrs': 'nrs',
  'menu.nrsDesc': 'chains of 2 to 4 inputs and a chain confirmation',
  'menu.difficulty': 'difficulty',
  'menu.attempts': 'attempts',
  'menu.start': 'start',
  'menu.explained': 'explained',

  'difficulty.normal': 'Normal',
  'difficulty.competitivo': 'Competitive',
  'difficulty.experto': 'Expert',

  'game.attempt': 'attempt',
  'game.mode': 'mode',
  'game.difficulty': 'difficulty',
  'game.frames': 'frames',
  'game.phase.ready': 'press a button',
  'game.phase.readyMotion': 'start the motion',
  'game.phase.buffer': 'preparation',
  'game.phase.waiting': 'wait for the blue signal',
  'game.phase.timed': 'confirm now',
  'game.phase.late': 'too late',
  'game.phase.done': 'attempt closed',

  'game.preparation': 'preparation (directions)',
  'game.sequence': 'sequence (buffer)',
  'game.confirmation': 'confirmation (hit)',
  'game.command': 'confirmation (chain + hit)',
  'game.commandTitle': 'command',

  'game.signalTitle': 'signal box',
  'game.signalWatch': 'watch the color',
  'game.signalHit': 'hit now',
  'game.signalReady': 'waiting',

  'game.readyTitle': 'press any button to start',
  'game.readyTitle.classic': 'press a button (1 or 2) to start',
  'game.readyTitle.motion': 'start with the motion',
  'game.readyBody':
    'once the player presses any button on their pad the command appears and the signal box starts changing color until the blue comes out',
  'game.readyBody.motion':
    'once the player starts the command motion the preparation appears and the signal box starts changing color until the blue comes out',
  'game.readyNrs': 'command or sequence if the player is NRS',
  'game.readyClassic': 'the hit is confirmed with button 1 or 2',

  'game.hint.ready': 'press any button to start the attempt',
  'game.hint.readyMotion': 'the motion starts the attempt: run the directions in order',
  'game.hint.buffer': 'enter the sequence in order: the rest stays buffered',
  'game.hint.waiting': 'ready: watch the signal box and wait for the blue',
  'game.hint.timed': 'blue signal on the box: confirm inside the window',
  'game.hint.done': 'attempt closed',

  'game.inputs': 'pressed inputs',
  'game.inputsEmpty': 'no inputs',

  'results.title': 'history',
  'results.attempts': 'attempts',
  'results.average': 'average',
  'results.best': 'best',
  'results.worst': 'worst',
  'results.session': 'set',
  'results.saved': 'saved',
  'results.empty': 'no attempts yet',
  'results.status.pronto': 'EARLY',
  'results.status.tarde': 'LATE',
  'results.status.sin-preparar': 'NOT READY',

  'session.completed': 'session completed',
  'session.hits': 'hits',
  'session.noHits': 'no hits',
  'session.framesWord': 'frames',

  'game.stop': 'stop',
  'game.restart': 'restart set',
  'game.noSession': 'no active session',
  'game.noSessionDesc': 'start a set to measure your reactions',
  'game.backMenu': 'back to menu',

  'rules.title': 'how it works',
  'rules.close': 'close',
  'rules.r1.title': 'the signal box keeps changing color',
  'rules.r1.body':
    'The signal box sits apart from the commands: the commands are shown neutral and the only thing that changes color is that box, which varies like all the things happening in a fight. The noise colors come from a similar cold gamut (cyan, teal, deep blue, indigo, violet) but are never identical to each other, so you have to read the hue. At a higher difficulty the color changes faster.',
  'rules.r2.title': 'prepare the input (it can be buffered)',
  'rules.r2.body':
    'Before the blue signal you execute the buffered part. In classic, shoryuken, haduken, tatsu and super start with a button (1 or 2) and then the motion; 360 and half moon start straight with the motion, with no button first. In NRS it is a chain of 2 to 4 inputs: hits, or one direction (back or forward) at the front followed by hits (like 1 1 2 4, back 1 2 or 2 3). There are never only directions and never several directions in the same chain, and the chain always ends with a button; the same button does not repeat three times in a row either. You can enter it early, the game keeps it. The blue signal comes out at random as soon as you start the chain, without waiting for you to finish it: the chain only helps you execute, what gets measured is the confirmation. You get at least one second to read the chain and buffer it, and the colors keep cycling during that wait; after that the blue can come at any moment.',
  'rules.r3.title': 'normal blue is the hit',
  'rules.r3.body':
    'When the signal box turns normal blue the confirmation window opens. In NRS the confirmation is always a chain: the two-key motion plus the hit (like ↓→ 1, ↓← 2 or ←→ 3) or the double hit (like 2 3); never a loose direction and never a loose button. In classic you press the hit button (1 or 2). Up never shows up and a bare down never goes right before a button. Blue is never filler, only the hit. The input you have to confirm shows up in light green.',
  'rules.r4.title': 'measured in frames',
  'rules.r4.body':
    'Frames are counted from the blue signal to the last press of the confirmation: the rest of the sequence is buffer and does not penalize. If you go over the window the frames are saved anyway, in red, and they also count for the average, the worst (max) and the best (min). Firing the special before the blue is EARLY.',
  'rules.classicCommands': 'classic commands',
  'rules.classicPattern.button': 'button + motion + hit',
  'rules.classicPattern.motion': 'motion + hit',
  'rules.nrsCommands': 'NRS commands',
  'rules.nrsDoubleHit': 'two buttons (for example 2 3)',
  'rules.window': 'confirmation window',
  'rules.controls': 'controls',
  'rules.controls.dirs': 'arrows',
  'rules.controls.dirsBody': '8 directions (hold two for diagonals)',
  'rules.controls.buttons': '1 2 3 4',
  'rules.controls.buttonsBody': 'X, Y, A, B buttons (in classic only 1 and 2)',
  'rules.controls.pad': 'gamepad',
  'rules.controls.padBody': 'any standard pad: PS5, Xbox or Hitbox',
  'rules.controls.stick': 'stick / d-pad',
  'rules.controls.stickBody': 'directions and face buttons for the hits',
  'rules.nrsNote':
    'in NRS the confirmation is always a chain: a two-key motion (down forward, down back, back forward) plus the hit, or the double hit; in the preparation the only possible direction is a single one (back or forward) and it goes first, down only shows up inside the confirmation chains; the active buttons are 1, 2, 3 and 4, in classic only 1 and 2',

  'theme.dark': 'dark',
  'theme.light': 'light',
  'lang.es': 'ES',
  'lang.en': 'EN',
};

export const dictionaries: Record<Language, Record<StringKey, string>> = { es, en };
