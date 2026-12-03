// Pure game state machine for EchoTiles. No DOM/audio dependencies.
import type { Grid, Vec2 } from './types.js';
import { generateLevel, type LevelConfig } from './levels.js';
import { echo, pathReveals } from './echo.js';
import { isWin, winProgress } from './match.js';
import { tileAt } from './grid.js';

export type GameStatus = 'playing' | 'won';

export interface GameState {
  level: number;
  grid: Grid;
  config: LevelConfig;
  /** Set of "x,y" keys revealed by echoes */
  revealed: Set<string>;
  /** Number of echoes sent */
  echoesSent: number;
  /** Consecutive echoes that revealed at least one new path cell */
  streak: number;
  bestStreak: number;
  /** Cumulative score: 100 per new path cell + 25 per streak level */
  score: number;
  status: GameStatus;
  /** Last echo result (for UI display) */
  lastEcho: { origin: Vec2; direction: Vec2; revealedCount: number; newPathCount: number } | null;
}

export function key(x: number, y: number): string {
  return `${x},${y}`;
}

/** Create a fresh game for a level. */
export function createGame(level: number): GameState {
  const { grid, config } = generateLevel(level);
  return {
    level,
    grid,
    config,
    revealed: new Set<string>(),
    echoesSent: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    status: 'playing',
    lastEcho: null,
  };
}

/**
 * Send an echo from origin along direction. Returns a NEW state (immutable).
 * Echoes sent after winning are ignored (state returned unchanged).
 */
export function sendEcho(state: GameState, origin: Vec2, direction: Vec2): GameState {
  if (state.status === 'won') return state;
  const tile = tileAt(state.grid, origin.x, origin.y);
  if (!tile) return state;

  const result = echo(state.grid, origin, direction, {
    decay: state.config.decay,
    threshold: state.config.threshold,
    maxDistance: state.config.maxDistance,
  });

  const revealed = new Set(state.revealed);
  for (const r of result.revealed) revealed.add(key(r.x, r.y));

  const newPathCells = pathReveals(state.grid, result).filter(
    (r) => !state.revealed.has(key(r.x, r.y)),
  );
  const streak = newPathCells.length > 0 ? state.streak + 1 : 0;
  const score = state.score + newPathCells.length * 100 + (streak > 0 ? streak * 25 : 0);

  const next: GameState = {
    ...state,
    revealed,
    echoesSent: state.echoesSent + 1,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    score,
    status: isWin(state.grid, revealed) ? 'won' : 'playing',
    lastEcho: {
      origin: { ...origin },
      direction: result.direction,
      revealedCount: result.count,
      newPathCount: newPathCells.length,
    },
  };
  return next;
}

/** Reset the current level (fresh state, same level). */
export function resetGame(state: GameState): GameState {
  return createGame(state.level);
}

/** Progress toward win, 0..1 */
export function progress(state: GameState): number {
  return winProgress(state.grid, state.revealed);
}

/** Whether the game is won. */
export function isGameWon(state: GameState): boolean {
  return state.status === 'won';
}
