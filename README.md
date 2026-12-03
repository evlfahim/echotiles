# EchoTiles

A browser tile-matching game where every move sends an **echo** that reveals the hidden path — sound is the core navigation mechanic, not decoration.

![EchoTiles desktop](docs/screenshots/desktop.png)

![EchoTiles mobile](docs/screenshots/mobile.png)

## Why EchoTiles?

| Alternative | Limitation | EchoTiles |
| --- | --- | --- |
| Generic maze games | No feedback loop; path is static | Every move sends an echo that reveals tiles, direction, and distance |
| Static tile matchers | Solution hidden behind pure pattern memory | Echo propagation reveals the path — sound drives navigation |
| Audio-only puzzles | No visual grid or clear win state | Visual grid + clear win state, with audio as the mechanic |

## Features

- Deterministic seeded grids with hidden paths
- Echo propagation reveals tiles, direction, and distance
- Tile matching by pitch, color, and shape
- Progressive levels with increasing echo decay
- Score, streaks, and local best-time persistence
- Keyboard, touch, and pointer controls
- Accessible contrast, reduced-motion, and mute modes
- Pure core logic separated from the DOM/audio UI

## Install and run

```bash
npm install
npm run dev      # Vite dev server
npm run preview  # serve the production build
```

## Tests

```bash
npm test         # vitest run
npm run test:watch
npm run build    # build:core + vite build
npm run check    # contrast check + tests + build
```

## Controls

- **Pointer/touch:** click/tap a tile to select, click/tap again (or swipe) to echo.
- **Keyboard:** arrows/WASD move the cursor, Enter/Space selects or echoes, Escape deselects, Enter advances on win.
- **Mute:** the speaker button (persisted in localStorage). Reduced-motion and `prefers-contrast: more` are respected.

## Project layout

```
src/core/    Pure, dependency-free game engine (no DOM, no audio)
src/ui/      DOM/audio layer (main.ts, audio.ts, style.css)
test/        Vitest suites for the core engine and UI
scripts/     check-contrast.mjs (WCAG contrast token check)
```

## Becoming a plugin

`src/core` is pure TypeScript with zero runtime dependencies — no DOM, no audio, no globals. `npm run build:core` compiles it to `dist-core/` (JS + `.d.ts`), and `package.json` `main`/`types`/`exports` point at the compiled output, so a browser extension, game shell, or workshop tool can wrap the same engine:

```ts
import { createGame, sendEcho, progress, isGameWon } from 'echotiles';

let state = createGame(1);
state = sendEcho(state, { x: 0, y: 0 }, { x: 1, y: 0 });
console.log(progress(state), isGameWon(state), state.score);
```

The engine has no side effects, so it is safe to run in service workers, workers, or Node.

## Design notes

- **Deterministic:** grids and paths derive from a per-level seed, so a level is identical on every device.
- **Immutable state:** `sendEcho` returns a new `GameState`; the UI never mutates core state.
- **Accessibility:** skip link, aria-live status announcements, dialog role on the win overlay, 44px touch targets, visible focus rings, contrast-checked tokens.
