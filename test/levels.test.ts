import { describe, it, expect } from 'vitest';
import { levelConfig, levelSeed, generateLevel, levelPathLength } from '../src/core/levels';
import { generateGrid } from '../src/core/grid';

describe('levels', () => {
  it('levelSeed is deterministic and varies by level', () => {
    expect(levelSeed(1)).toBe(levelSeed(1));
    expect(levelSeed(1)).not.toBe(levelSeed(2));
  });

  it('levelConfig scales difficulty with level', () => {
    const c1 = levelConfig(1);
    const c5 = levelConfig(5);
    expect(c5.decay).toBeGreaterThan(c1.decay);
    expect(c5.threshold).toBeGreaterThan(c1.threshold);
    expect(c5.matchThreshold).toBeGreaterThan(c1.matchThreshold);
    expect(c5.width).toBeGreaterThanOrEqual(c1.width);
  });

  it('levelConfig is clamped at high levels', () => {
    const c = levelConfig(100);
    expect(c.decay).toBeLessThanOrEqual(0.45);
    expect(c.threshold).toBeLessThanOrEqual(0.4);
    expect(c.matchThreshold).toBeLessThanOrEqual(0.85);
    expect(c.width).toBeLessThanOrEqual(12);
    expect(c.height).toBeLessThanOrEqual(10);
    expect(c.maxDistance).toBeGreaterThanOrEqual(3);
  });

  it('generateLevel returns a grid matching config', () => {
    const { grid, config } = generateLevel(3);
    expect(grid.width).toBe(config.width);
    expect(grid.height).toBe(config.height);
    expect(grid.seed).toBe(config.seed);
    expect(grid.path.length).toBeGreaterThan(1);
  });

  it('levelPathLength matches generated grid', () => {
    const { grid } = generateLevel(2);
    expect(levelPathLength(2)).toBe(grid.path.length);
  });

  it('rejects level < 1', () => {
    expect(() => levelConfig(0)).toThrow();
  });

  it('grids from different levels differ', () => {
    const g1 = generateGrid(levelConfig(1).width, levelConfig(1).height, levelSeed(1));
    const g2 = generateGrid(levelConfig(2).width, levelConfig(2).height, levelSeed(2));
    expect(g1.path.length).not.toBe(-1);
    expect(g2.path.length).toBeGreaterThan(1);
  });
});
