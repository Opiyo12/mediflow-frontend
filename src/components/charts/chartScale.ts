/**
 * Rounds the largest value UP to a tidy number for the top of a chart's scale:
 * 7 -> 10, 23 -> 25, 140 -> 200, 0 -> 1.
 * Tidy steps (1, 2, 2.5, 5, 10) make the grid lines easy to read.
 */
export function getNiceMax(largest: number): number {
  if (largest <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(largest));
  const step = [1, 2, 2.5, 5, 10].find((item) => item * power >= largest) ?? 10;
  return step * power;
}

/** The share of `value` in `max`, as a CSS percentage: (5, 20) -> "25%". */
export function toPercent(value: number, max: number): string {
  return `${max > 0 ? (value / max) * 100 : 0}%`;
}
