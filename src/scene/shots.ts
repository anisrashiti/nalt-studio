import type { Shot } from "./state";

export type SectionId = "top" | "about" | "services" | "work" | "contact";

/**
 * A named point of the film. `at` runs from 0, when the section reaches the top
 * of the screen, to 1, when its end reaches the bottom. Below 0 it counts
 * screens before the section. Values not named carry on from the point before.
 */
export type Point = { section: SectionId; at: number; shot: Partial<Shot> };

/** A run of points without a cut. The film cuts only while the screen is black. */
export type Reel = { start: Shot; points: Point[] };
export type Film = { aspect: number; reels: Reel[] };

const PERCHED: Shot = {
  camX: 0, camY: 0.45, camZ: 2.7, lookX: 0, lookY: 0, lookZ: 0, fov: 35, panX: 0.18, panY: 0.16,
  mothX: 0, mothY: 0, mothZ: 0, pitch: -0.95, yaw: 3.4, roll: 0.2,
  fold: 0, beat: 0.4, pace: 0.17, light: 1, place: 0.7, land: 0, visible: 1,
};

const FLYING: Shot = {
  ...PERCHED,
  camX: 0, camY: 0, camZ: 4, panX: 0, panY: 0,
  mothX: 2.1, mothY: 1.5, mothZ: -1.2, pitch: -0.75, yaw: 3.7, roll: 0.6,
  beat: 1, pace: 1.5, place: 0.4, visible: 0,
};

/** Head up, back to the camera: the pose that matches the chevron. */
const FACING = { yaw: Math.PI, pitch: -Math.PI / 2, roll: 0 };

const landing: Point[] = [
  { section: "contact", at: -0.75, shot: {} },
  { section: "contact", at: -0.35, shot: { visible: 1 } },
  { section: "contact", at: 0.2, shot: { mothX: 0.9, mothY: 0.55, mothZ: 0, roll: -0.35, yaw: 3.2, pitch: -1, land: 0, fold: 0, place: 0.3 } },
  { section: "contact", at: 0.62, shot: { ...FACING, land: 1, fold: 0.35, beat: 0.5, pace: 0.9, place: 0 } },
  { section: "contact", at: 0.78, shot: { fold: 1, beat: 0, pace: 0.2 } },
  { section: "contact", at: 0.84, shot: { visible: 1 } },
  { section: "contact", at: 0.93, shot: { visible: 0 } },
];

export const wide: Film = {
  aspect: 1.6,
  reels: [
    {
      start: PERCHED,
      points: [
        { section: "top", at: 0, shot: {} },
        { section: "about", at: 0, shot: { camX: 0.25, camY: 0.6, camZ: 0.9, lookX: 0.03, lookY: 0.3, lookZ: 0.1, panX: 0, panY: 0.15, beat: 0.2 } },
        { section: "about", at: 1, shot: { camX: 0.1, camY: 0.68, camZ: 0.8, lookX: 0, light: 1 } },
        { section: "services", at: 0, shot: { camX: -0.3, camY: 0.46, camZ: 0.8, lookX: -0.36, lookY: 0.28, lookZ: 0, panY: 0, light: 0.95, beat: 0.08 } },
        { section: "services", at: 0.45, shot: { camX: -0.5, camY: 0.4, camZ: 0.72, lookX: -0.62, lookY: 0.3, light: 0.92 } },
        { section: "services", at: 0.88, shot: { camX: -0.95, camY: 0.55, camZ: 0.85, lookX: -0.9, lookY: 0.45, visible: 1 } },
        { section: "work", at: -0.3, shot: { camX: -1.5, camY: 0.9, camZ: 1.3, lookX: -1.4, lookY: 0.7, visible: 0 } },
      ],
    },
    { start: FLYING, points: landing },
  ],
};

export const tall: Film = {
  aspect: 0.462,
  reels: [
    {
      start: { ...PERCHED, camY: 0.4, camZ: 5.1, yaw: 3.3, pitch: -1.1, roll: 0.75, panX: 0.05, panY: 0.2 },
      points: [
        { section: "top", at: 0, shot: {} },
        { section: "about", at: 0, shot: { camX: 0.15, camY: 0.75, camZ: 1.5, lookX: 0, lookY: 0.27, lookZ: 0.1, panX: 0, panY: 0.2, roll: 0.35, beat: 0.2 } },
        { section: "about", at: 1, shot: { camX: 0, camY: 0.8, camZ: 1.35 } },
        { section: "services", at: 0, shot: { camX: -0.3, camY: 0.55, camZ: 1.25, lookX: -0.4, lookY: 0.3, lookZ: 0, panY: 0.08, light: 0.95, beat: 0.08 } },
        { section: "services", at: 0.45, shot: { camX: -0.5, camY: 0.5, camZ: 1.1, lookX: -0.6, lookY: 0.4, light: 0.92 } },
        { section: "services", at: 0.88, shot: { camX: -0.8, camY: 0.65, camZ: 1.2, lookX: -0.8, lookY: 0.55, visible: 1 } },
        { section: "work", at: -0.3, shot: { camX: -1.3, camY: 1, camZ: 1.6, lookX: -1.3, lookY: 0.8, visible: 0 } },
      ],
    },
    { start: { ...FLYING, mothX: 1.2, mothY: 1.8 }, points: landing.map((point) => (point.at === 0.2 ? { ...point, shot: { ...point.shot, mothX: 0.35, mothY: 0.5 } } : point)) },
  ],
};

export type Track = { times: number[]; shots: Shot[] };

/** Fills in carried values and turns named points into scroll positions. */
export function layOut({ start, points }: Reel, position: (point: Point) => number): Track {
  const shots: Shot[] = [];
  for (const { shot } of points) shots.push({ ...(shots.at(-1) ?? start), ...shot });
  return { times: points.map(position), shots };
}

/**
 * The shot at one scroll position. A monotone cubic runs through all points, so
 * the camera never stops at a point and never swings past one.
 */
export function sample({ times, shots }: Track, time: number, out: Shot) {
  const last = times.length - 1;
  if (time <= times[0]) return Object.assign(out, shots[0]);
  if (time >= times[last]) return Object.assign(out, shots[last]);
  let i = 0;
  while (time > times[i + 1]) i++;
  const span = times[i + 1] - times[i];
  const t = (time - times[i]) / span;
  for (const key of Object.keys(out) as (keyof Shot)[]) {
    const slope = (k: number) => (shots[k + 1][key] - shots[k][key]) / (times[k + 1] - times[k]);
    const tangent = (k: number) => {
      if (k === 0 || k === last) return 0;
      const [before, after] = [slope(k - 1), slope(k)];
      return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
    };
    const [a, b] = [shots[i][key], shots[i + 1][key]];
    const [ta, tb] = [tangent(i) * span, tangent(i + 1) * span];
    const t2 = t * t;
    const t3 = t2 * t;
    out[key] = a * (2 * t3 - 3 * t2 + 1) + ta * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + tb * (t3 - t2);
  }
  return out;
}
