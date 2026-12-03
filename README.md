# EchoTiles

A browser tile-matching game where every move sends an **echo** that reveals the hidden path — sound is the core navigation mechanic, not decoration.

## How it plays

- A seeded grid hides a path from **start** to **end**.
- Click (or tap / use the keyboard) a tile to select it, then send an echo in a direction.
- The echo propagates along the direction, losing energy per step; tiles above the energy threshold are revealed.
- Reveal every path cell to win. Echoes that reveal new path cells build a streak and score.
- Levels scale up: bigger grids, stronger echo decay, tighter thresholds.

## Run

```bash
npm install
npm run dev      # Vite dev server
npm run preview  # serve the production build
```

## Test

```bash
npm test         # vitest run (38 tests)
npm run test:watch
```

## Build

```bash
npm run build    # vite build -> dist/
npm run check    # contrast check + tests + build
```

## Controls

- **Pointer/touch:** click/tap a tile to select, click/tap again (or swipe) to echo.
- **Keyboard:** arrows/WASD move the cursor, Enter/Space selects or echoes, Escape deselects, Enter advances on win.
- **Mute:** the speaker button (persisted in localStorage). Reduced-motion and `prefers-contrast: more` are respected.

## Project layout

```
src/core/    Pure, dependency-free game engine (no DOM, no audio)
  types.ts     Vec2, Tile, Grid, EchoResult
  grid.ts      Seeded grid + path generation (mulberry32 PRNG)
  echo.ts      Echo propagation, decay, reveal rules
  match.ts     Tile matching (shape/hue/pitch), win detection
  levels.ts    Level config + difficulty scaling
  game.ts      Pure immutable state machine (createGame/sendEcho/resetGame/progress/isGameWon)
  best.ts      Best-time/score records (pure; UI owns localStorage)
  index.ts     Public API barrel
src/ui/      DOM/audio layer
  main.ts      Rendering, input (keyboard/pointer/touch), HUD, win overlay
  audio.ts     WebAudio echo blips, chimes, fanfare, mute, reduced-motion
  style.css    Responsive layout, contrast tokens, focus states
test/         Vitest suites for the core engine
scripts/      check-contrast.mjs (WCAG contrast token check)
```

## Wrapping src/core as a plugin

`src/core` is pure TypeScript with zero runtime dependencies — no DOM, no audio, no globals. Import it directly from a browser extension, game shell, or workshop tool:

```ts
import {
  createGame, sendEcho, resetGame, progress, isGameWon,
  generateLevel, levelConfig, levelPathLength,
  echo, echoRadius, pathReveals,
  matchScore, isMatch, findMatches, isWin, winProgress,
  recordResult, formatTime, emptyBest,
  type GameState, type Grid, type Vec2,
} from 'echotiles';

let state = createGame(1);
state = sendEcho(state, { x: 0, y: 0 }, { x: 1, y: 0 });
console.log(progress(state), isGameWon(state), state.score);
```

For a packaged plugin, `npm run build:core` compiles `src/core` to `dist-core/` (JS + `.d.ts`) and `package.json` `main`/`types`/`exports` point at the compiled output, so consumers can `import { createGame, ... } from 'echotiles'` in plain Node, a browser extension, or a game shell without a TS loader. The engine has no side effects, so it is safe to run in service workers, workers, or Node.

## Design notes

- **Deterministic:** grids and paths derive from a per-level seed (`levelSeed`), so a level is identical on every device.
- **Immutable state:** `sendEcho` returns a new `GameState`; the UI never mutates core state.
- **Accessibility:** skip link, aria-live status announcements, dialog role on the win overlay, 44px touch targets, visible focus rings, contrast-checked tokens.
