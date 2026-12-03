import { describe, it, expect } from 'vitest';
import { generateGrid, tileAt, isPathCell, createRng } from '../src/core/grid';

describe('generateGrid', () => {
  it('is deterministic for the same seed', () => {
    const a = generateGrid(6, 5, 42);
    const b = generateGrid(6, 5, 42);
    expect(a).toEqual(b);
  });
  it('differs across seeds', () => {
    const a = generateGrid(6, 5, 1);
    const b = generateGrid(6, 5, 2);
    expect(a.path).not.toEqual(b.path);
  });
  it('path starts at start and ends at end', () => {
    const g = generateGrid(8, 6, 7);
    expect(g.path[0]).toEqual(g.start);
    expect(g.path[g.path.length - 1]).toEqual(g.end);
  });
  it('path cells are contiguous and inside bounds', () => {
    const g = generateGrid(8, 6, 7);
    for (let i = 1; i < g.path.length; i++) {
      const d = Math.abs(g.path[i].x - g.path[i - 1].x) + Math.abs(g.path[i].y - g.path[i - 1].y);
      expect(d).toBe(1);
    }
    for (const p of g.path) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(g.width);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThan(g.height);
    }
  });
  it('marks path tiles and start/end types', () => {
    const g = generateGrid(6, 6, 99);
    expect(tileAt(g, g.start.x, g.start.y)?.type).toBe('start');
    expect(tileAt(g, g.end.x, g.end.y)?.type).toBe('end');
    for (const p of g.path) expect(isPathCell(g, p.x, p.y)).toBe(true);
  });
});

describe('createRng', () => {
  it('produces values in [0,1)', () => {
    const r = createRng(123);
    for (let i = 0; i < 100; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
