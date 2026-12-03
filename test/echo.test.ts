import { describe, it, expect } from 'vitest';
import { generateGrid } from '../src/core/grid';
import { echo, echoRadius, pathReveals, normalizeDirection } from '../src/core/echo';

describe('echo', () => {
  const grid = generateGrid(8, 6, 42);

  it('normalizes direction', () => {
    expect(normalizeDirection({ x: 0, y: 0 })).toEqual({ x: 1, y: 0 });
    expect(normalizeDirection({ x: 5, y: -3 })).toEqual({ x: 1, y: -1 });
  });

  it('reveals cells along direction up to maxDistance', () => {
    const r = echo(grid, { x: 0, y: 0 }, { x: 1, y: 0 }, { maxDistance: 3, decay: 0 });
    expect(r.count).toBe(3);
    expect(r.revealed.map((c) => c.x)).toEqual([1, 2, 3]);
    expect(r.direction).toEqual({ x: 1, y: 0 });
  });

  it('stops at grid boundary', () => {
    const r = echo(grid, { x: 6, y: 0 }, { x: 1, y: 0 }, { maxDistance: 5, decay: 0 });
    expect(r.count).toBe(1); // only x=7
  });

  it('decays energy and stops below threshold', () => {
    const r = echo(grid, { x: 0, y: 0 }, { x: 1, y: 0 }, { maxDistance: 8, decay: 0.5, threshold: 0.3 });
    // energy: 0.5, 0.25 -> only first cell
    expect(r.count).toBe(1);
  });

  it('pathReveals filters to path cells', () => {
    const r = echo(grid, grid.start, { x: 1, y: 0 }, { maxDistance: 8, decay: 0 });
    const path = pathReveals(grid, r);
    for (const p of path) {
      const t = grid.tiles[p.y][p.x];
      expect(['path', 'start', 'end']).toContain(t.type);
    }
  });

  it('echoRadius reveals cells within radius', () => {
    const r = echoRadius(grid, { x: 3, y: 3 }, 2);
    expect(r.count).toBeGreaterThan(0);
    for (const c of r.revealed) {
      const d = Math.max(Math.abs(c.x - 3), Math.abs(c.y - 3));
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThanOrEqual(2);
    }
  });
});
