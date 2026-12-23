import type { Shot, View } from "./state";

export type SectionId = "top" | "about" | "work" | "services" | "process" | "contact";
export type ServiceId = "websites" | "online-stores" | "custom-software";

/**
 * A named point of the flight. In a section, `at` runs from 0, when it reaches
 * the top of the screen, to 1, when its end reaches the bottom. Below 0 it
 * counts screens before the section. At a service, 0 is when its text is in the
 * middle of the screen, and `at` counts screens around that moment. Values not
 * named carry on from the point before.
 */
export type Point = ({ section: SectionId } | { service: ServiceId }) & { at: number; shot: Partial<Shot> };

/** A flight without a cut. The film cuts only while the screen is black. */
export type Reel = { view: View; start: Shot; points: Point[] };
export type Film = { aspect: number; reels: Reel[] };

const SITTING: Shot = {
  mothX: 0.18, mothY: 0.16, mothZ: 3.3, yaw: -0.165, pitch: -0.435, roll: 0.482,
  fold: 0, air: 0, place: 0.7, land: 0, visible: 1,
};

/** Out of sight above the right corner, before the last flight. */
const AWAY: Shot = { ...SITTING, mothX: 0.5, mothY: 0.95, mothZ: 4.6, yaw: -0.9, pitch: -0.2, roll: -0.4, air: 1, place: 0 };

/** Head up, back to the camera: the pose that matches the chevron. */
const FACING = { yaw: 0, pitch: 0, roll: 0 };

const WIDE_VIEW: View = { position: [0, 0.543, 3.255], fov: 35, pan: [0.18, 0.16] };
const TALL_VIEW: View = { position: [0, 0.508, 6.48], fov: 35, pan: [0.05, 0.2] };
const LANDING_VIEW: View = { position: [0, 0, 4], fov: 35, pan: [0, 0] };

/** Out through the top before Work, which stays plain black. */
const leave = (mothX: number, mothY: number): Point[] => [
  { section: "work", at: -0.22, shot: { mothX, mothY, yaw: 0.2, visible: 1 } },
  { section: "work", at: -0.21, shot: { visible: 0 } },
];

/** The scene comes back while the moth is still above the screen. */
const arrive = (section: SectionId, at: number): Point[] => [
  { section, at, shot: { visible: 0 } },
  { section, at: at + 0.01, shot: { visible: 1 } },
];

const settle: Point[] = [
  { section: "contact", at: 0.69, shot: { ...FACING, land: 1, fold: 0.8, air: 0.3 } },
  { section: "contact", at: 0.79, shot: { fold: 1, air: 0 } },
  { section: "contact", at: 0.84, shot: { visible: 1 } },
  { section: "contact", at: 0.93, shot: { visible: 0 } },
];

export const wide: Film = {
  aspect: 1.6,
  reels: [
    {
      view: WIDE_VIEW,
      start: SITTING,
      points: [
        { section: "top", at: 0, shot: {} },
        // Rises as the headline clears, then dives and swings up beside About.
        { section: "about", at: -0.72, shot: { mothX: 0.08, mothY: 0.2, mothZ: 4.3, yaw: -0.3, pitch: -0.3, roll: -0.1, air: 1, place: 0.4 } },
        { section: "about", at: -0.4, shot: { mothX: 0.12, mothY: 0, mothZ: 4.6, yaw: 0.35, roll: 0.1, place: 0.1 } },
        { section: "about", at: -0.14, shot: { mothX: 0.24, mothY: -0.12, yaw: 0.45, pitch: -0.25, roll: 0.2, place: 0 } },
        { section: "about", at: 0.2, shot: { mothX: 0.25, mothY: 0.04, mothZ: 4.8, yaw: 0.05, roll: 0.1 } },
        { section: "about", at: 0.9, shot: { mothX: 0.23, mothY: 0.1, yaw: -0.25, roll: -0.2 } },
        ...leave(0.3, 0.8),
      ],
    },
    {
      view: WIDE_VIEW,
      start: { ...AWAY, mothX: 0.3, mothY: 0.8 },
      points: [
        ...arrive("services", -0.48),
        { service: "websites", at: -0.2, shot: { mothX: 0.25, mothY: 0.3, mothZ: 4.6, yaw: 0.25, pitch: -0.25, roll: 0.25 } },
        { service: "websites", at: 0, shot: { mothX: 0.25, mothY: 0.03, mothZ: 4.8, yaw: -0.15, roll: -0.1 } },
        { service: "websites", at: 0.2, shot: { mothX: 0.2, mothY: 0.1, yaw: -0.5, roll: -0.35 } },
        { service: "websites", at: 0.42, shot: { mothX: 0, mothY: 0.05, mothZ: 4.1, yaw: -0.5, roll: -0.35 } },
        { service: "online-stores", at: -0.16, shot: { mothX: -0.2, mothY: -0.07, yaw: -0.45, roll: -0.2 } },
        { service: "online-stores", at: 0.02, shot: { mothX: -0.25, mothY: 0.02, mothZ: 5.1, yaw: 0.15, roll: 0.15 } },
        { service: "online-stores", at: 0.2, shot: { mothX: -0.2, mothY: 0.1, yaw: 0.5, roll: 0.12 } },
        { service: "online-stores", at: 0.42, shot: { mothX: 0, mothY: 0.05, mothZ: 4.1, yaw: 0.5, roll: 0.12 } },
        { service: "custom-software", at: -0.16, shot: { mothX: 0.2, mothY: -0.07, yaw: 0.45, roll: 0.05 } },
        { service: "custom-software", at: 0.02, shot: { mothX: 0.25, mothY: 0, mothZ: 4.8, yaw: -0.1, roll: -0.1 } },
        { service: "custom-software", at: 0.25, shot: { mothX: 0.23, mothY: 0.08, yaw: -0.3, roll: -0.25, visible: 1 } },
        { section: "process", at: -0.22, shot: { mothX: 0.04, mothY: 0.76, yaw: -0.2, visible: 1 } },
        { section: "process", at: -0.21, shot: { visible: 0 } },
      ],
    },
    {
      view: LANDING_VIEW,
      start: AWAY,
      points: [
        ...arrive("contact", -0.43),
        { section: "contact", at: 0, shot: { mothX: 0.25, mothY: 0.14, mothZ: 4.8, yaw: -0.4, roll: -0.35 } },
        { section: "contact", at: 0.18, shot: { mothX: 0.24, mothY: 0.06, yaw: 0.1, roll: 0.1 } },
        { section: "contact", at: 0.36, shot: { mothX: 0.08, mothY: 0.1, yaw: -0.4, roll: -0.35 } },
        { section: "contact", at: 0.52, shot: { mothX: -0.03, mothY: 0.08, yaw: -0.25, roll: -0.15, fold: 0.15, land: 0 } },
        ...settle,
      ],
    },
  ],
};

export const tall: Film = {
  aspect: 0.462,
  reels: [
    {
      view: TALL_VIEW,
      start: { ...SITTING, mothX: 0.05, mothY: 0.2, mothZ: 6.5, yaw: -0.077, pitch: -0.386, roll: 0.9 },
      points: [
        { section: "top", at: 0, shot: {} },
        // Takes off, drops past the headline, and rises again over About.
        { section: "about", at: -0.72, shot: { mothX: -0.05, mothY: 0.27, mothZ: 8.6, yaw: -0.4, pitch: -0.3, roll: -0.1, air: 1, place: 0.4 } },
        { section: "about", at: -0.34, shot: { mothX: -0.04, mothY: -0.06, mothZ: 9.2, yaw: 0.3, roll: 0.2, place: 0.1 } },
        { section: "about", at: 0, shot: { mothX: 0.1, mothY: 0.14, mothZ: 9.4, yaw: 0.35, pitch: -0.25, roll: 0.15, place: 0 } },
        { section: "about", at: 0.95, shot: { mothX: 0.11, mothY: 0.24, yaw: -0.15, roll: -0.15 } },
        ...leave(0.1, 0.75),
      ],
    },
    {
      view: TALL_VIEW,
      start: { ...AWAY, mothX: 0.1, mothY: 0.75, mothZ: 9.8 },
      points: [
        ...arrive("services", -0.6),
        { service: "websites", at: -0.35, shot: { mothX: -0.1, mothY: 0.24, yaw: -0.2, pitch: -0.25, roll: -0.15 } },
        { service: "websites", at: 0.05, shot: { mothX: -0.1, mothY: 0.17, yaw: 0.25, roll: 0.15 } },
        { service: "online-stores", at: -0.55, shot: { mothX: 0.02, mothY: 0.25, mothZ: 8.1, yaw: 0.5, roll: 0.12 } },
        { service: "online-stores", at: -0.32, shot: { mothX: 0.1, mothY: 0.17, mothZ: 9.8, yaw: 0.2, roll: 0.15 } },
        { service: "online-stores", at: 0.05, shot: { mothX: 0.1, mothY: 0.24, yaw: -0.25, roll: -0.15 } },
        { service: "custom-software", at: -0.55, shot: { mothX: -0.02, mothY: 0.13, mothZ: 8.1, yaw: -0.5, roll: -0.35 } },
        { service: "custom-software", at: -0.32, shot: { mothX: -0.1, mothY: 0.22, mothZ: 9.8, yaw: -0.2, roll: -0.15 } },
        { service: "custom-software", at: 0.05, shot: { mothX: -0.1, mothY: 0.2, yaw: 0.2, roll: 0.15, visible: 1 } },
        { section: "process", at: -0.31, shot: { mothX: 0.1, mothY: 0.75, yaw: 0.35, visible: 1 } },
        { section: "process", at: -0.3, shot: { visible: 0 } },
      ],
    },
    {
      view: LANDING_VIEW,
      // Comes in from the side, below the title, which has the top of the screen.
      start: { ...AWAY, mothX: 0.95, mothY: -0.16, mothZ: 9.6, yaw: -0.6 },
      points: [
        ...arrive("contact", -0.31),
        { section: "contact", at: 0.04, shot: { mothX: 0.1, mothY: 0.04, yaw: -0.4, roll: -0.3 } },
        { section: "contact", at: 0.16, shot: { mothX: -0.05, mothY: 0, yaw: -0.2, roll: -0.15 } },
        { section: "contact", at: 0.36, shot: { mothX: 0.08, mothY: 0.04, yaw: 0.35, roll: 0.2 } },
        { section: "contact", at: 0.52, shot: { mothX: 0, mothY: -0.08, yaw: 0.1, roll: 0.1, fold: 0.1, land: 0 } },
        ...settle,
      ],
    },
  ],
};

export type Track = { times: number[]; shots: Shot[] };

/** Fills in carried values and turns named points into scroll positions. */
export function layOut({ start, points }: Reel, position: (point: Point) => number): Track {
  const shots: Shot[] = [];
  const times: number[] = [];
  for (const point of points) {
    shots.push({ ...(shots.at(-1) ?? start), ...point.shot });
    // On very low screens two points can land in the wrong order.
    times.push(Math.max(position(point), (times.at(-1) ?? -Infinity) + 1));
  }
  return { times, shots };
}

/**
 * The shot at one scroll position. A monotone cubic runs through all points, so
 * the moth curves from one to the next and never swings past one.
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
