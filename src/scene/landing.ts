import { createFlight, type Lens } from "./path";
import type { Shot, View } from "./state";

/** How many characters the small moth is wide with its wings open, at every size. One is 2 by 3 pixels once it sits on a large screen. */
export const CHARACTERS = 78;

/** From the middle of the landed moth down to the letters, in half wing spans. Exactly eleven characters, so the feet end on a full row. */
export const STAND = 11 / 26;

/** The middle of its feet, left of the middle of the moth, in half wing spans. */
const FEET = 5 / 78;

/** Head to the left, seen from the side and a little from above, with the wings swept back. */
const LANDED = {
  yaw: -1.45, pitch: 0.05, roll: 0.85, lead: 0, follow: 0, swing: 0,
  fold: 0.9, raise: 0.2, grip: 1, air: 0, place: 0, branch: 0, shed: 0, visible: 1,
} as const satisfies Partial<Shot>;

/** Wing span of the landed moth, in pixels. Folded, it looks 90 pixels wide on large screens. Where the note is smaller, it is too: 70 pixels. */
const SPAN = { large: 156, small: 121 };

/** It comes in this much larger, though never larger than this share of a wide screen, so it is smaller than anywhere else. */
const ENTRY = { times: 1.4, share: 0.18 };

/** When it touches the letters, how far they give, in pixels, and when they are back. As shares of the flight. */
const DIP = { touch: 0.9, deepest: 0.93, over: 0.975, text: 2, body: 4 };

type Spot = { x: number; y: number };

export type LastScreen = {
  /** The canvas, in pixels. */
  width: number;
  height: number;
  /** The point on the letters where the moth stands, at the end of the page. */
  spot: Spot;
  /** Right edge of the email sentence, which the moth never crosses, and its middle. */
  sentence: Spot;
  /** Pixels of scroll before the last screen holds still, from when How it works is gone. */
  approach: number;
  /** Pixels of scroll for which it holds still. */
  hold: number;
};

/** 0 at both ends and 1 at the deepest point, without a corner. */
function dipAt(share: number) {
  const { touch, deepest, over } = DIP;
  if (share <= touch || share >= over) return 0;
  const t = share < deepest ? (share - touch) / (deepest - touch) : (over - share) / (over - deepest);
  return t * t * (3 - 2 * t);
}

/**
 * The last flight: in from the top right, down past the sentence, and onto the
 * note. It is measured from the page and counted back from its end, so the moth
 * has always landed when the page ends.
 */
export function createLanding({ width, height, spot, sentence, approach, hold }: LastScreen, view: View, seen: Lens) {
  const span = width >= 1024 ? SPAN.large : SPAN.small;
  const entry = width > height ? Math.max(span, Math.min(span * ENTRY.times, width * ENTRY.share)) : span * ENTRY.times;
  const length = approach + hold;

  const at = ({ x, y }: Spot, wide: number) => ({
    mothX: x / width - 0.5,
    mothY: 0.5 - y / height,
    mothZ: (2 * width) / (seen.wide * wide),
  });
  const rest = { x: spot.x + (FEET * span) / 2, y: spot.y - (STAND * span) / 2 };
  const landed: Shot = { ...LANDED, ...at(rest, span) };

  // It comes in over the right edge, below the menu, and passes beside the sentence. Where
  // there is little room for that, it dives along the edge with its wings half folded.
  const narrow = width - sentence.x < 1.2 * span;
  const start = { x: width + 0.55 * entry, y: (width >= 1024 ? 88 : 64) + 0.5 * entry };
  const passing = span + (narrow ? 0.15 : 0.4) * (entry - span);
  const pass = {
    x: Math.max(Math.min((sentence.x + width) / 2, sentence.x + 1.6 * span), sentence.x + (narrow ? 0.44 : 0.6) * passing),
    y: sentence.y - 0.02 * height,
  };
  const between = (from: Spot, to: Spot, across: number, down: number) => ({ x: from.x + across * (to.x - from.x), y: from.y + down * (to.y - from.y) });
  // Just before it touches down. Every point before this one is further right, so it never turns back.
  const above = { x: rest.x + 0.38 * span, y: rest.y - 0.36 * span };
  const flying = { lead: 1, fold: 0, raise: 0.1, grip: 0, air: 1 };
  const steps: [share: number, shot: Partial<Shot>][] = [
    [0, { ...flying, ...at(start, entry) }],
    [0.25, { ...at(between(start, pass, narrow ? 0.86 : 0.55, 0.36), span + 0.75 * (entry - span)), fold: narrow ? 0.3 : 0 }],
    [0.5, { ...at(pass, passing), fold: narrow ? 0.55 : 0 }],
    [0.68, { ...at(between(pass, above, 0.49, 0.64), span + 0.15 * (entry - span)), fold: 0 }],
    [0.82, { ...at(above, span * 1.03), lead: 0.7, fold: 0.15, raise: 0.35, grip: 0.2 }],
    [DIP.touch, { ...landed, fold: 0.3, raise: 0.55, air: 0.25 }],
    [DIP.over, { fold: 0.8, raise: 0.25, air: 0 }],
    [1, landed],
  ];
  const shots: Shot[] = [];
  for (const [, shot] of steps) shots.push({ ...(shots.at(-1) ?? landed), ...shot });
  const flight = createFlight({ times: steps.map(([share]) => (share - 1) * length), shots }, landed, view, seen, height);

  return {
    length,
    spot,
    /** `left` is how many pixels the page can still scroll. Gives how far the text dips, in pixels. */
    shot(left: number, out: Shot) {
      flight.shot(-left, out);
      const dip = dipAt(1 - left / length);
      out.mothY -= (dip * DIP.body) / height;
      return dip * DIP.text;
    },
    camera: flight.camera(0),
    landed,
  };
}

export type Landing = ReturnType<typeof createLanding>;
