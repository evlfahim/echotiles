// Tile matching: compare tiles by pitch, color (hue), and shape. Pure.
import type { Grid, Tile, Vec2 } from './types.js';
import { tileAt } from './grid.js';

export interface MatchWeights {
  shape: number;
  hue: number;
  pitch: number;
}

export const DEFAULT_WEIGHTS: MatchWeights = { shape: 0.5, hue: 0.3, pitch: 0.2 };

/** Circular hue distance 0..180 */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

/** Normalized similarity 0..1 for a pair of tiles. */
export function matchScore(a: Tile, b: Tile, weights: MatchWeights = DEFAULT_WEIGHTS): number {
  const shapeScore = a.shape === b.shape ? 1 : 0;
  const hueScore = 1 - hueDistance(a.hue, b.hue) / 180;
  const pitchRange = 440; // grid pitch range is 220..660
  const pitchScore = 1 - Math.min(1, Math.abs(a.pitch - b.pitch) / pitchRange);
  const total = weights.shape + weights.hue + weights.pitch;
  return (weights.shape * shapeScore + weights.hue * hueScore + weights.pitch * pitchScore) / total;
}

export function isMatch(a: Tile, b: Tile, threshold = 0.7, weights?: MatchWeights): boolean {
  return matchScore(a, b, weights) >= threshold;
}

/** All tiles in the grid that match the tile at origin (excluding origin). */
export function findMatches(grid: Grid, origin: Vec2, threshold = 0.7, weights?: MatchWeights): Tile[] {
  const originTile = tileAt(grid, origin.x, origin.y);
  if (!originTile) return [];
  const matches: Tile[] = [];
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (x === origin.x && y === origin.y) continue;
      const t = grid.tiles[y][x];
      if (isMatch(originTile, t, threshold, weights)) matches.push(t);
    }
  }
  return matches;
}

/**
 * Win detection: the player has revealed every path cell (start and end included).
 * revealed is a set of "x,y" keys.
 */
export function isWin(grid: Grid, revealed: Set<string>): boolean {
  return grid.path.every((p) => revealed.has(`${p.x},${p.y}`));
}

/** Progress toward win: fraction of path cells revealed, 0..1 */
export function winProgress(grid: Grid, revealed: Set<string>): number {
  if (grid.path.length === 0) return 1;
  let count = 0;
  for (const p of grid.path) {
    if (revealed.has(`${p.x},${p.y}`)) count++;
  }
  return count / grid.path.length;
}
