# test reactions

App para entrenar **ejecución** y **reacciones** con comandos de pelea. Mide tus tiempos de
confirmación en frames, guarda el historial y te dice en qué nivel estás.

Incluye interfaz **español / inglés** y tema **dark / light** (se guardan en el navegador).

## Requisitos

- Node 26 (`node --version`)
- npm 11

## Puesta en marcha

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
```

Otros scripts:

```bash
npm run build    # build de produccion en dist/
npm run preview  # sirve dist/
npm test         # tests del motor (vitest)
npm run typecheck
```

## Cómo se juega

Cada intento tiene una **preparación** (sin cronometrar) y una **confirmación** (cronometrada).

1. **press any button start**: el intento está en espera. Cuando pulsas cualquier botón del mando, el
   comando aparece y el cuadro central empieza a moverse.
2. **Preparación (buffer)**: ejecutas la parte bufferizada del comando. Puedes adelantarla, el juego la
   guarda y no penaliza.
   - **clásico**: las direcciones del comando (shoryuken, haduken, tatsu, 360, media luna, super). El
     golpe de confirmación solo puede ser el **botón 1 (X) o el 2 (Y)**.
   - **NRS**: una **secuencia corta de 2 a 4 inputs** que mezcla botones (1, 2, 3, 4) y direcciones
     (por ejemplo `⬅️ + 1`, `1, 1`, `2, 2`). Las direcciones son **atrás, adelante y abajo**; arriba
     nunca sale y un `⬇️` suelto nunca va justo antes de un botón.
3. **Señal azul**: cuando el **cuadro de señal** se pone **azul normal** arranca la ventana de
   confirmación. El azul nunca es relleno: solo el hit.
4. **Confirmación** (dentro de la ventana), la cadena NRS más el golpe:
   - **clásico**: pulsas el botón de golpe (1 o 2).
   - **NRS**: ejecutas la **cadena + el golpe**. Las cadenas son `←` (atrás), `→` (adelante),
     `↓→` (abajo adelante), `↓←` (abajo atrás) y `←→` (atrás adelante), y a veces **solo el golpe**
     (`1`, `3`). Cada cadena son 1 o 2 direcciones más 1 o 2 botones.
5. **Frames**: se miden de la señal azul hasta la **última pulsación** de la confirmación. El resto de la
   secuencia es buffer, así que no cuenta: si la secuencia es `1,3` y el siguiente es `2`, se evalúa
   cuánto demoraste en pulsar `2`. Igual con ejercicios tipo `2, ←→ 3`.
   Pulsar antes de la señal es **PRONTO**; pasarse es **TARDE**, y en ese caso **se guardan los frames
   igualmente** (se ven en rojo) para que cuenten en el promedio, el mejor (mínimo) y el peor (máximo).

Ventanas por dificultad (frames a 60 fps): **Normal 18-22**, **Competitivo 15-18**, **Experto 12-15**.
Intentos por tanda: 10, 15, 20 o 25.

### Colores (y por qué están así)

En una pelea pasan muchas cosas a la vez, así que el **cuadro de señal** simula el ruido visual del
combate y tú tienes que estar pendiente de él:

- **El cuadro de señal va aparte de los comandos.** Es un elemento propio, encima del panel de
  comando, y es lo único que tiene color. Los comandos se muestran neutrales en su propia tarjeta.
- **Los comandos no tienen color.** Los chips son neutros, salvo **el input que tienes que confirmar**,
  que se marca en **verde claro** (el siguiente del buffer y el golpe de confirmación).
- **El cuadro va variando solo** con colores de ruido de una **gama fría parecida pero no idéntica**
  (cian, teal, azul profundo, índigo, violeta...) y **cada vez más rápido cuanto más alta la
  dificultad**: Normal ~135 ms por cambio, Competitivo ~85 ms, Experto ~55 ms. Al ser todos de la
  misma familia, el ojo no puede fiarse del "salto de color" y tiene que afinar el matiz.
- **El azul está reservado para el hit.** Cuando el cuadro se pone azul normal es el único momento en
  que la pulsación cuenta. Ningún color de ruido es ese azul (`#1e88e5`), así que no hay falsos
  positivos; además el hit lleva borde sólido, glow y latido para que nunca se confunda con el ruido.

### Controles

| Entrada | Direcciones | Botones |
| --- | --- | --- |
| Teclado | flechas (combina dos para diagonales) | `1` `2` `3` `4` = X, Y, A, B |
| Mando | stick izquierdo o cruceta | botones de cara (PS5, Xbox, Hitbox) |

En clásico solo `1` y `2` activan el golpe de confirmación; en NRS están activos `1`, `2`, `3` y `4`.

Las diagonales se aceptan de varias formas: pulsadas a la vez, en dos golpes seguidos o barriendo
el stick, y el motor tolera un paso saltado (input skipping).

## Estructura

```text
src/
 |--components/      header, modal de reglas, cuadro de señal, panel de comando, historial
 |--game/            motor puro: attempt (construcción) y matching (direcciones)
 |--hooks/           listeners de teclado, mando, tema y tecla escape
 |--i18n/            diccionario ES/EN, traductor y nombres de comando/dificultad
 |--routes/          route.ts (router), home-route.tsx, game-route.tsx
 |--states/          zustand: buffer-inputs, game-store, settings-store, history-store
 |--utils/           comandos, dificultad, frames, colores, tipos
 |--index.tsx        punto de entrada
```

La lógica de juego vive fuera de React (`src/game`) y el estado en zustand (`src/states`), así que los
componentes son funciones puras de presentación. Los `useEffect` solo aparecen en `src/hooks`.

## Historial

Los intentos se guardan en `localStorage` (`test-reactions.history`). El panel de historial muestra el
promedio, el peor frame (máximo) y el mejor frame (mínimo) de la tanda y del historial guardado.

Los intentos **tardíos también entran en esas estadísticas**: guardan los frames que gastaste (se ven
en rojo en el historial) y cuentan para el promedio, el peor y el mejor. Solo se quedan fuera los
intentos sin medir (pronto o sin preparar).
