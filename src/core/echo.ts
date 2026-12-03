// Echo propagation: sound waves reveal hidden path tiles. Pure, deterministic.
import type { EchoResult, Grid, Vec2 } from './types.js';
import { tileAt } from './grid.js';

export interface EchoOptions {
  /** Maximum tiles to reveal along the direction */
  maxDistance?: number;
  /** Energy lost per step, 0..0.9 (default 0.15) */
  decay?: number;
  /** Minimum energy to still reveal a tile (default 0.2) */
  threshold?: number;
}

/** Normalize a direction to an axis-aligned unit vector (diagonal allowed). */
export function normalizeDirection(dir: Vec2): Vec2 {
  const dx = Math.sign(dir.x);
  const dy = Math.sign(dir.y);
  if (dx === 0 && dy === 0) return { x: 1, y: 0 };
  return { x: dx, y: dy };
}

/**
 * Send an echo from origin along direction. Tiles are revealed while the
 * echo energy stays above the threshold; each step multiplies energy by
 * (1 - decay). Out-of-bounds cells stop the echo.
 */
export function echo(grid: Grid, origin: Vec2, direction: Vec2, options: EchoOptions = {}): EchoResult {
  const maxDistance = options.maxDistance ?? 5;
  const decay = Math.min(0.9, Math.max(0, options.decay ?? 0.15));
  const threshold = options.threshold ?? 0.2;
  const dir = normalizeDirection(direction);

  const revealed: EchoResult['revealed'] = [];
  let energy = 1;
  for (let d = 1; d <= maxDistance; d++) {
    energy *= 1 - decay;
    if (energy < threshold) break;
    const x = origin.x + dir.x * d;
    const y = origin.y + dir.y * d;
    if (tileAt(grid, x, y) === null) break;
    revealed.push({ x, y, distance: d });
  }

  return { revealed, direction: dir, count: revealed.length };
}

/** Reveal all path cells within a radius of origin (used for "ping" echoes). */
export function echoRadius(grid: Grid, origin: Vec2, radius: number, decay = 0): EchoResult {
  const revealed: EchoResult['revealed'] = [];
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const dx = x - origin.x;
      const dy = y - origin.y;
      const dist = Math.max(Math.abs(dx), Math.abs(dy)); // Chebyshev distance
      if (dist === 0 || dist > radius) continue;
      const energy = Math.pow(1 - decay, dist);
      if (energy < 0.2) continue;
      revealed.push({ x, y, distance: dist });
    }
  }
  revealed.sort((a, b) => a.distance - b.distance || a.y - b.y || a.x - b.x);
  return { revealed, direction: { x: 0, y: 0 }, count: revealed.length };
}

/** Filter revealed cells down to path cells (the hidden path). */
export function pathReveals(grid: Grid, result: EchoResult): EchoResult['revealed'] {
  return result.revealed.filter((r) => {
    const t = tileAt(grid, r.x, r.y);
    return t !== null && (t.type === 'path' || t.type === 'start' || t.type === 'end');
  });
}
