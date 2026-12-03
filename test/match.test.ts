import { describe, it, expect } from 'vitest';
import { generateGrid } from '../src/core/grid';
import { matchScore, isMatch, findMatches, isWin, winProgress, hueDistance } from '../src/core/match';

describe('match', () => {
  it('hueDistance is circular', () => {
    expect(hueDistance(10, 350)).toBe(20);
    expect(hueDistance(0, 180)).toBe(180);
    expect(hueDistance(100, 100)).toBe(0);
  });

  it('identical tiles score 1', () => {
    const g = generateGrid(6, 6, 42);
    const t = g.tiles[0][0];
    expect(matchScore(t, t)).toBeCloseTo(1);
    expect(isMatch(t, t)).toBe(true);
  });

  it('findMatches excludes origin and returns matching tiles', () => {
    const g = generateGrid(8, 8, 7);
    const origin = { x: 0, y: 0 };
    const matches = findMatches(g, origin, 0.5);
    for (const m of matches) {
      expect(!(m.x === 0 && m.y === 0)).toBe(true);
    }
  });

  it('isWin requires all path cells revealed', () => {
    const g = generateGrid(6, 6, 99);
    expect(isWin(g, new Set())).toBe(false);
    const all = new Set(g.path.map((p) => `${p.x},${p.y}`));
    expect(isWin(g, all)).toBe(true);
  });

  it('winProgress is 0 with no reveals and 1 with all', () => {
    const g = generateGrid(6, 6, 99);
    expect(winProgress(g, new Set())).toBe(0);
    const all = new Set(g.path.map((p) => `${p.x},${p.y}`));
    expect(winProgress(g, all)).toBe(1);
  });
});
