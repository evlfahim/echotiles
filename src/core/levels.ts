// Level generation and difficulty scaling. Pure, deterministic.
import type { Grid } from './types.js';
import { generateGrid } from './grid.js';

export interface LevelConfig {
  level: number;
  width: number;
  height: number;
  seed: number;
  /** Echo energy lost per step */
  decay: number;
  /** Minimum energy to reveal a tile */
  threshold: number;
  /** Max tiles an echo can reveal */
  maxDistance: number;
  /** Match threshold for tile matching */
  matchThreshold: number;
}

/** Deterministic seed for a level. */
export function levelSeed(level: number): number {
  let h = (level * 2654435761) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 2246822519) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** Difficulty scaling: grid grows, decay rises, thresholds tighten with level. */
export function levelConfig(level: number): LevelConfig {
  if (level < 1) throw new Error('level must be >= 1');
  const width = Math.min(6 + Math.floor((level - 1) / 2), 12);
  const height = Math.min(5 + Math.floor((level - 1) / 3), 10);
  const decay = Math.min(0.1 + (level - 1) * 0.03, 0.45);
  const threshold = Math.min(0.2 + (level - 1) * 0.02, 0.4);
  const maxDistance = Math.max(7 - Math.floor((level - 1) / 2), 3);
  const matchThreshold = Math.min(0.65 + (level - 1) * 0.02, 0.85);
  return { level, width, height, seed: levelSeed(level), decay, threshold, maxDistance, matchThreshold };
}

/** Generate a level: config + grid. */
export function generateLevel(level: number): { grid: Grid; config: LevelConfig } {
  const config = levelConfig(level);
  const grid = generateGrid(config.width, config.height, config.seed);
  return { grid, config };
}

/** Total path length for a level (for progress display). */
export function levelPathLength(level: number): number {
  return generateLevel(level).grid.path.length;
}
