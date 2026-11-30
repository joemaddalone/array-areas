export interface Cell<T = any> {
  row: number;
  col: number;
  val: T;
}

export interface NeighborsOptions {
  diagonal?: boolean;
  wrap?: boolean;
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
