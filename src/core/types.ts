// Core types for EchoTiles. Pure data, no DOM/audio dependencies.

export interface Vec2 {
  x: number;
  y: number;
}

export type TileShape = 'circle' | 'square' | 'triangle' | 'diamond';

export type TileType = 'start' | 'end' | 'path' | 'empty';

export interface Tile {
  x: number;
  y: number;
  type: TileType;
  shape: TileShape;
  /** Hue 0-359 used for color matching */
  hue: number;
  /** Base pitch in Hz used for pitch matching */
  pitch: number;
}

export interface Grid {
  width: number;
  height: number;
  tiles: Tile[][];
  /** Ordered list of path cells from start to end (inclusive) */
  path: Vec2[];
  start: Vec2;
  end: Vec2;
  seed: number;
}

export interface EchoResult {
  /** Cells revealed by the echo, with distance from origin */
  revealed: { x: number; y: number; distance: number }[];
  /** Direction of propagation (unit vector components) */
  direction: Vec2;
  /** Number of tiles revealed */
  count: number;
}
