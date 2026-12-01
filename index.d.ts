export interface Cell<T = any> {
  row: number;
  col: number;
  val: T;
}

export type DistanceMetric = 'chebyshev' | 'manhattan' | 'euclidean';

export interface DistanceOptions {
  metric?: DistanceMetric;
}

export interface NeighborsOptions {
  diagonal?: boolean;
  wrap?: boolean;
}

export interface RayOptions<T = any> {
  until?: (cell: Cell<T>) => boolean;
}

export function col(
  arr: any[][],
  col: number,
): [];

export function row(
  arr: any[][],
  row: number,
): [];

export function diagonal(
  arr: any[][],
  row: number,
  col: number,
): [];

export function antidiagonal(
  arr: any[][],
  row: number,
  col: number,
): [];

export function area(
  arr: any[][],
  cell1: [number, number],
  cell2: [number, number],
): [][] | [];

export function neighbors<T = any>(
  arr: T[][],
  row: number,
  col: number,
  options?: NeighborsOptions,
): Cell<T>[];

export function line<T = any>(
  arr: T[][],
  start: [number, number],
  end: [number, number],
): Cell<T>[];

export function ray<T = any>(
  arr: T[][],
  origin: [number, number],
  direction: [number, number],
  options?: RayOptions<T>,
): Cell<T>[];

export function ring<T = any>(
  arr: T[][],
  row: number,
  col: number,
  distance: number,
  options?: DistanceOptions,
): Cell<T>[];

export function radius<T = any>(
  arr: T[][],
  row: number,
  col: number,
  maxDistance: number,
  options?: DistanceOptions,
): Cell<T>[];

export type SpiralDirection = 'clockwise' | 'counterclockwise';

export type SpiralMode = 'outward' | 'inward';

export interface SpiralOptions {
  origin?: [number, number];
  direction?: SpiralDirection;
  mode?: SpiralMode;
}

export function spiral<T = any>(
  arr: T[][],
  options?: SpiralOptions,
): Cell<T>[];
