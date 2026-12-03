// Seeded grid and path generation. Pure, deterministic.
import type { Grid, Tile, TileShape, Vec2 } from './types.js';

/** mulberry32: tiny deterministic PRNG */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHAPES: TileShape[] = ['circle', 'square', 'triangle', 'diamond'];

function key(x: number, y: number): string {
  return `${x},${y}`;
}

/** Generate a deterministic grid with a hidden path from start to end. */
export function generateGrid(width: number, height: number, seed: number): Grid {
  if (width < 2 || height < 2) throw new Error('grid must be at least 2x2');
  const rng = createRng(seed);

  const start: Vec2 = { x: 0, y: Math.floor(rng() * height) };
  const end: Vec2 = { x: width - 1, y: Math.floor(rng() * height) };

  // Random walk from start to end: mostly rightward, with vertical jogs.
  const path: Vec2[] = [{ ...start }];
  const seen = new Set<string>([key(start.x, start.y)]);
  let cur = { ...start };
  let guard = 0;
  while ((cur.x !== end.x || cur.y !== end.y) && guard < width * height * 4) {
    guard++;
    const options: Vec2[] = [];
    if (cur.x < end.x) options.push({ x: 1, y: 0 });
    if (cur.y < end.y) options.push({ x: 0, y: 1 });
    if (cur.y > end.y) options.push({ x: 0, y: -1 });
    // occasional sideways jog to make the path interesting
    if (cur.x < end.x && rng() < 0.35) options.push({ x: 0, y: cur.y < end.y ? 1 : -1 });
    if (options.length === 0) break;
    const dir = options[Math.floor(rng() * options.length)];
    const next = { x: cur.x + dir.x, y: cur.y + dir.y };
    if (next.x < 0 || next.x >= width || next.y < 0 || next.y >= height) continue;
    if (seen.has(key(next.x, next.y))) continue;
    seen.add(key(next.x, next.y));
    path.push({ ...next });
    cur = next;
  }
  // Guarantee the end is reachable: if walk stalled, append a straight line.
  if (cur.x !== end.x || cur.y !== end.y) {
    while (cur.x !== end.x) {
      cur = { x: cur.x + Math.sign(end.x - cur.x), y: cur.y };
      path.push({ ...cur });
    }
    while (cur.y !== end.y) {
      cur = { x: cur.x, y: cur.y + Math.sign(end.y - cur.y) };
      path.push({ ...cur });
    }
  }

  const pathSet = new Set(path.map((p) => key(p.x, p.y)));
  const tiles: Tile[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      const isStart = x === start.x && y === start.y;
      const isEnd = x === end.x && y === end.y;
      const isPath = pathSet.has(key(x, y));
      const shape = SHAPES[Math.floor(rng() * SHAPES.length)];
      const hue = Math.floor(rng() * 360);
      const pitch = 220 + Math.floor(rng() * 440);
      row.push({
        x,
        y,
        type: isStart ? 'start' : isEnd ? 'end' : isPath ? 'path' : 'empty',
        shape,
        hue,
        pitch,
      });
    }
    tiles.push(row);
  }

  return { width, height, tiles, path, start, end, seed };
}

export function tileAt(grid: Grid, x: number, y: number): Tile | null {
  if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return null;
  return grid.tiles[y][x];
}

export function isPathCell(grid: Grid, x: number, y: number): boolean {
  const t = tileAt(grid, x, y);
  return t !== null && (t.type === 'path' || t.type === 'start' || t.type === 'end');
}
