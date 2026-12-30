import type { Shot, View } from "./state";

export type SectionId = "top" | "about" | "work" | "services";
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
export type Reel = { start: Shot; points: Point[] };
export type Film = { aspect: number; view: View; reels: Reel[] };

const SITTING: Shot = {
  mothX: 0.07, mothY: 0.12, mothZ: 2.85, yaw: 1, pitch: 0.25, roll: -1.35, lead: 0, follow: 0, swing: 0,
  fold: 0.45, raise: 0.5, grip: 1, air: 0, place: 1, branch: 0, shed: 0, visible: 1,
};

/** The same pose on low screens, such as short laptops: smaller, further up and to the right, clear of the headline. */
const SITTING_LOW: Shot = { ...SITTING, mothX: 0.17, mothY: 0.2, mothZ: 3.6 };

/** The same pose above the headline on upright screens. */
const SITTING_TALL: Shot = { ...SITTING, mothX: -0.04, mothY: 0.18, mothZ: 5.6 };

/** Out of sight above the right corner, before the second flight. */
const AWAY: Shot = { ...SITTING, fold: 0, mothX: 0.5, mothY: 0.95, mothZ: 4.6, yaw: -0.9, pitch: -0.2, roll: -0.4, raise: 0, grip: 0, air: 1, place: 0 };

const WIDE_VIEW: View = { position: [0, 0.543, 3.255], fov: 35, pan: [0.18, 0.16] };
const TALL_VIEW: View = { position: [0, 0.508, 6.48], fov: 35, pan: [0.05, 0.2] };

type Step = { at: number; x: number; y: number; away: number } & Partial<Shot>;

/**
 * The jump off the branch. `x`, `y` and `away` are measured from where the
 * moth sits: shares of the screen, and how many times further from the camera.
 */
const JUMP: Step[] = [
  { at: -1.4, x: 0, y: 0, away: 1 },
  // Crouches: the body sinks towards the feet, the wings go up, the branch gives.
  { at: -1.2, x: -0.03, y: -0.13, away: 1, yaw: 0.92, fold: 0.05, raise: 0.85, branch: -0.09 },
  { at: -1.09, x: -0.035, y: -0.16, away: 1, yaw: 0.88, fold: 0, raise: 1.05, branch: -0.15, shed: 0 },
  // Pushes off: the legs stretch and the branch is kicked down.
  { at: -0.99, x: 0, y: -0.115, away: 1, yaw: 0.72, raise: 0.95, grip: 1, branch: -0.26, shed: 0.05 },
  { at: -0.92, x: 0.05, y: -0.045, away: 1.06, yaw: 0.7, roll: -1.35, raise: 0.7, grip: 0.9, air: 0, branch: -0.24, shed: 0.16 },
  // In the air: the wings open and the branch springs back.
  { at: -0.81, x: 0.115, y: -0.01, away: 1.15, yaw: 0.8, roll: -0.95, raise: 0.05, grip: 0.45, air: 0.3, place: 1, branch: 0.04, shed: 0.4 },
];

/** On upright screens the branch drops out of the picture. */
const DROP: Step[] = [
  { at: -0.66, x: 0.15, y: -0.01, away: 1.3, yaw: 0.9, pitch: 0, roll: -0.7, raise: 0.15, grip: 0, place: 0.8, branch: -1.1, shed: 0.8 },
  { at: -0.48, x: 0.17, y: -0.02, away: 1.46, pitch: -0.2, roll: -0.4, raise: 0, air: 1, place: 0.5, branch: -3.2, shed: 1 },
  { at: -0.36, x: 0.18, y: -0.03, away: 1.52, place: 0, branch: -5 },
];

/** Fits the jump to a screen. `reach` scales its moves across and up. */
const launch = (steps: Step[], from: Shot, reach: { x: number; y: number }): Point[] =>
  steps.map(({ at, x, y, away, place, ...pose }) => ({
    section: "about",
    at,
    shot: {
      ...pose,
      ...(place !== undefined && { place: place * from.place }),
      mothX: from.mothX + x * reach.x,
      mothY: from.mothY + y * reach.y,
      mothZ: from.mothZ * away,
    },
  }));

/** Out through the top before Work, which stays plain black. */
const leave = (mothX: number, mothY: number): Point[] => [
  { section: "work", at: -0.22, shot: { mothX, mothY, yaw: 0.2, visible: 1 } },
  { section: "work", at: -0.21, shot: { visible: 0 } },
];

/** The scene comes back while the moth is still above the screen. */
const arrive = (at: number): Point[] => [
  { section: "services", at, shot: { visible: 0 } },
  { section: "services", at: at + 0.01, shot: { visible: 1 } },
];

/** Out past the top corner after the last service, before How it works comes in. */
const leaveForGood = (shot: Partial<Shot>, at: number): Point[] => [
  { service: "custom-software", at, shot: { ...shot, visible: 1 } },
  { service: "custom-software", at: at + 0.01, shot: { visible: 0 } },
];

/**
 * From the branch to Work on wide screens. The points only say where the moth
 * is: up and away to the right, round, closer past the text, and off again.
 * `first` is where it is just after the jump.
 */
const about = (first: Pick<Shot, "mothX" | "mothY" | "mothZ">): Point[] => [
  { section: "about", at: -0.66, shot: { ...first, lead: 1, follow: 1, swing: -0.2, raise: 0, grip: 0, air: 1, branch: -0.03, shed: 0.7 } },
  { section: "about", at: -0.4, shot: { mothX: 0.3, mothY: 0.155, mothZ: 6.1, swing: -0.42, branch: 0, shed: 1, place: 0.6 } },
  { section: "about", at: -0.24, shot: { mothX: 0.33, mothY: 0.14, mothZ: 7.2, swing: -0.42, place: 0.2 } },
  { section: "about", at: -0.06, shot: { mothX: 0.315, mothY: 0.03, mothZ: 6, swing: -0.2, place: 0 } },
  { section: "about", at: 0.16, shot: { mothX: 0.285, mothY: -0.055, mothZ: 4.7, swing: 0.08 } },
  { section: "about", at: 0.5, shot: { mothX: 0.25, mothY: -0.058, mothZ: 4.4, swing: 0.2 } },
  { section: "about", at: 0.88, shot: { mothX: 0.215, mothY: -0.052, mothZ: 4.15, swing: 0.26 } },
  { section: "work", at: -0.97, shot: { mothX: 0.2, mothY: 0, mothZ: 4.25 } },
  { section: "work", at: -0.87, shot: { mothX: 0.215, mothY: 0.08, mothZ: 4.7, swing: 0.1 } },
  { section: "work", at: -0.66, shot: { mothX: 0.3, mothY: 0.17, mothZ: 6.9, swing: -0.2 } },
  { section: "work", at: -0.42, shot: { mothX: 0.42, mothY: 0.31, mothZ: 9.8, swing: -0.4 } },
  { section: "work", at: -0.24, shot: { mothX: 0.56, mothY: 0.52, mothZ: 13, swing: -0.45, visible: 1 } },
  { section: "work", at: -0.23, shot: { visible: 0 } },
];

export const wide: Film = {
  aspect: 1.6,
  view: WIDE_VIEW,
  reels: [
    {
      start: SITTING,
      points: [
        ...launch(JUMP, SITTING, { x: 1, y: 1 }),
        ...about({ mothX: 0.225, mothY: 0.1, mothZ: 3.95 }),
      ],
    },
    {
      start: { ...AWAY, mothX: 0.3, mothY: 0.8 },
      points: [
        // Below the title of the section before a link to it ends, so the wings never touch it.
        ...arrive(-0.54),
        { service: "websites", at: -0.36, shot: { mothX: 0.29, mothY: 0.3, mothZ: 4.8, yaw: 0.25, pitch: -0.25, roll: 0.25 } },
        { service: "websites", at: -0.17, shot: { mothX: 0.28, mothY: 0, mothZ: 5, yaw: 0, roll: 0 } },
        { service: "websites", at: 0.02, shot: { mothX: 0.25, mothY: 0.03, mothZ: 4.8, yaw: -0.15, roll: -0.1 } },
        { service: "websites", at: 0.2, shot: { mothX: 0.2, mothY: 0.1, yaw: -0.5, roll: -0.35 } },
        { service: "websites", at: 0.42, shot: { mothX: 0, mothY: 0.05, mothZ: 4.1, yaw: -0.5, roll: -0.35 } },
        { service: "online-stores", at: -0.16, shot: { mothX: -0.2, mothY: -0.07, yaw: -0.45, roll: -0.2 } },
        { service: "online-stores", at: 0.02, shot: { mothX: -0.25, mothY: 0.02, mothZ: 5.1, yaw: 0.15, roll: 0.15 } },
        { service: "online-stores", at: 0.2, shot: { mothX: -0.2, mothY: 0.1, yaw: 0.5, roll: 0.12 } },
        { service: "online-stores", at: 0.42, shot: { mothX: 0, mothY: 0.05, mothZ: 4.1, yaw: 0.5, roll: 0.12 } },
        { service: "custom-software", at: -0.16, shot: { mothX: 0.2, mothY: -0.07, yaw: 0.45, roll: 0.05 } },
        { service: "custom-software", at: 0.02, shot: { mothX: 0.25, mothY: 0, mothZ: 4.8, yaw: -0.1, roll: -0.1 } },
        { service: "custom-software", at: 0.16, shot: { mothX: 0.25, mothY: 0.02, yaw: 0.35, roll: 0.1 } },
        ...leaveForGood({ mothX: 0.6, mothY: 0.74, yaw: 0.72, roll: 0.25 }, 0.5),
      ],
    },
  ],
};

/** Below this height, in pixels, the headline of a wide screen would cover the sitting moth. */
export const LOW = 760;

/** The film for those screens. Only the opening differs. */
export const low: Film = {
  ...wide,
  reels: [
    {
      start: SITTING_LOW,
      points: [
        ...launch(JUMP, SITTING_LOW, { x: 0.8, y: 0.8 }),
        ...about({ mothX: 0.28, mothY: 0.17, mothZ: 4.6 }),
      ],
    },
    ...wide.reels.slice(1),
  ],
};

export const tall: Film = {
  aspect: 0.462,
  view: TALL_VIEW,
  reels: [
    {
      start: SITTING_TALL,
      points: [
        ...launch([...JUMP, ...DROP], SITTING_TALL, { x: 0.6, y: 0.5 }),
        { section: "about", at: 0, shot: { mothX: 0.1, mothY: 0.14, mothZ: 9.4, yaw: 0.35, pitch: -0.25, roll: 0.15, place: 0 } },
        // It stays below the title until the text leaves.
        { section: "about", at: 1, shot: { mothX: 0.11, mothY: 0.14, yaw: -0.15, roll: -0.15 } },
        ...leave(0.1, 0.63),
      ],
    },
    {
      start: { ...AWAY, mothX: 0.1, mothY: 0.75, mothZ: 9.8 },
      points: [
        ...arrive(-0.6),
        { service: "websites", at: -0.35, shot: { mothX: -0.04, mothY: 0.15, yaw: -0.2, pitch: -0.25, roll: -0.15 } },
        { service: "websites", at: 0.05, shot: { mothX: -0.08, mothY: 0.14, yaw: 0.25, roll: 0.15 } },
        { service: "online-stores", at: -0.55, shot: { mothX: 0.02, mothY: 0.25, mothZ: 8.1, yaw: 0.5, roll: 0.12 } },
        { service: "online-stores", at: -0.32, shot: { mothX: 0.1, mothY: 0.17, mothZ: 9.8, yaw: 0.2, roll: 0.15 } },
        { service: "online-stores", at: 0.05, shot: { mothX: 0.1, mothY: 0.24, yaw: -0.25, roll: -0.15 } },
        { service: "custom-software", at: -0.55, shot: { mothX: -0.02, mothY: 0.13, mothZ: 8.1, yaw: -0.5, roll: -0.35 } },
        { service: "custom-software", at: -0.32, shot: { mothX: -0.1, mothY: 0.22, mothZ: 9.8, yaw: -0.2, roll: -0.15 } },
        { service: "custom-software", at: 0.05, shot: { mothX: -0.1, mothY: 0.2, yaw: 0.3, roll: 0.15 } },
        ...leaveForGood({ mothX: 0.22, mothY: 0.68, yaw: 0.45, roll: 0.25 }, 0.37),
      ],
    },
  ],
};

/** Below this height, in pixels, the title of a section would cover the moth on an upright screen. */
export const SHORT = 768;

/** The film for those screens: beside a title the moth flies lower, and further away. */
export const short: Film = {
  ...tall,
  reels: tall.reels.map(({ start, points }) => ({
    start,
    points: points.map((point) => {
      const beside = "section" in point ? point.section === "about" && point.at >= 0 : point.service === "websites";
      const { mothY = 0 } = point.shot;
      return beside ? { ...point, shot: { ...point.shot, mothY: mothY - 0.035, mothZ: 12.5 } } : point;
    }),
  })),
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

const PLACE: ReadonlySet<keyof Shot> = new Set(["mothX", "mothY", "mothZ"]);

/**
 * The shot at one scroll position. A monotone cubic runs through all points, so
 * the moth goes from one to the next and never swings past one. Where the path
 * leads the nose, the place runs round through its points instead, so that the
 * direction never jumps.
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
      if (shots[k].lead === 1 && PLACE.has(key)) {
        const [left, right] = [times[k] - times[k - 1], times[k + 1] - times[k]];
        return (before * right + after * left) / (left + right);
      }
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
