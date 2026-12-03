# EchoTiles

> A browser tile-matching game where every move sends an echo that reveals the hidden path, turning sound into the core navigation mechanic instead of decoration.

Task: EchoTiles: browser tile-matching where echoes reveal hidden paths; better than generic mazes by making sound the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic maze games with no feedback loop
- Static tile matchers that hide the solution behind pure pattern memory
- Audio-only puzzles with no visual grid or clear win state

## Features
- Deterministic seeded grids with hidden paths
- Echo propagation reveals tiles, direction, and distance
- Tile matching by pitch, color, and shape
- Progressive levels with increasing echo decay
- Score, streaks, and local best-time persistence
- Keyboard, touch, and pointer controls
- Accessible contrast, reduced-motion, and mute modes
- Pure core logic separated from the DOM/audio UI

## Stack
Plain web app: TypeScript + Vite + Vitest, no paid services; core logic in src/core, UI in src/ui, WebAudio for echoes

## Becoming a plugin
Keep src/core pure and dependency-free; expose it as an npm package with match/echo/step/reset APIs so a browser extension, game shell, or workshop tool can wrap the same engine without the UI

## Steps
- [ ] 1. Set up project: npm init -y && npm i -D typescript vite vitest && add test/build scripts; run npm test
- [ ] 2. Create src/core/types.ts and src/core/grid.ts for seeded grids and paths; run npm test
- [ ] 3. Implement src/core/echo.ts for echo propagation and reveal rules; run npm test
- [ ] 4. Implement src/core/match.ts for tile matching and win detection; run npm test
- [ ] 5. Implement src/core/levels.ts for level generation and difficulty scaling; run npm test
- [ ] 6. Implement src/core/game.ts as a pure state machine; run npm test
- [ ] 7. Add src/ui/main.ts and index.html to render the grid; run npm run build
- [ ] 8. Add WebAudio echo playback with mute and reduced-motion support; run npm run build
- [ ] 9. Add keyboard, pointer, and touch input handling; run npm run build
- [ ] 10. Add score, streaks, and localStorage best times; run npm test
- [ ] 11. Add responsive layout, contrast, and accessibility checks; run npm run build
- [ ] 12. Write README.md with how to run, test, build, and wrap src/core as a plugin; run npm test && npm run build
