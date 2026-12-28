/** The curve behind Prem on the opening screen: a smooth line that rises from the table, drawn 1000 by 1000. */
export type Point = readonly [x: number, y: number];

export const points: Point[] = [
  [30, 1100],
  [70, 640],
  [235, 350],
  [500, 480],
  [800, 235],
  [1120, 420],
  [1500, 260],
  [1900, 480],
];

/** The points that can be pulled, one on each side of Prem. */
export const loose = [2, 4];

const lean = (all: Point[], i: number): Point => {
  const [before, after] = [all[Math.max(0, i - 1)]!, all[Math.min(all.length - 1, i + 1)]!];
  return [(after[0] - before[0]) / 5, (after[1] - before[1]) / 5];
};
const round = (...values: number[]) => values.map((value) => value.toFixed(1)).join(' ');

export const path = (all: Point[]) =>
  all
    .map(([x, y], i) => {
      if (!i) return `M${round(x, y)}`;
      const [previous, a, b] = [all[i - 1]!, lean(all, i - 1), lean(all, i)];
      return `C${round(previous[0] + a[0], previous[1] + a[1], x - b[0], y - b[1], x, y)}`;
    })
    .join('');

/** The two arms of a point, each with a small round end. */
export const ends = (all: Point[], i: number) => {
  const [[x, y], [dx, dy]] = [all[i]!, lean(all, i)];
  const dot = (cx: number, cy: number) => `M${round(cx - 6, cy)}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`;
  return `M${round(x - dx, y - dy)}L${round(x + dx, y + dy)}${dot(x - dx, y - dy)}${dot(x + dx, y + dy)}`;
};
