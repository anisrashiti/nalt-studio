import { sample, type Reel, type Track } from "./shots";
import { TRAIL, type Camera, type Shot, type View } from "./state";

type Vec = [x: number, y: number, z: number];

/** How much of the moth's way the view goes along, sideways and in depth. Below 1, so the moth still crosses the screen. */
const FOLLOW = { side: 0.79, depth: 0.12 };

/** The nose tips this much of the way towards or away from the visitor. All the way would flatten the moth into a line. */
const NOSE = 0.62;

/** In flight the back leans towards the sky, which shows both wings, and further into a turn. In radians. */
const LEAN = 0.5;
const BANK = { rate: 0.16, most: 0.35 };

/** Flying away, the wings are held higher, by this much of the tilt, in radians. Lower they show only their edge. */
const LIFT = { rate: 0.9, most: 0.36 };

/** How far around a moment the path is measured to find its direction, in screens of scroll. */
const REACH = 0.05;

/** Places of the view kept along a flight, per screen of scroll. */
const DETAIL = 160;

/** Size of the picture one unit in front of the camera. Narrower screens see a wider angle. */
export function lens({ fov }: View, aspect: number, screen: number) {
  const tall = 2 * Math.tan((fov * Math.PI) / 360) * Math.max(1, aspect / screen);
  return { tall, wide: tall * screen };
}

export type Lens = ReturnType<typeof lens>;

/** The moth's place seen from the camera: right, up, and minus the distance. */
export const fromCamera = ({ mothX, mothY, mothZ }: Shot, { pan }: View, { wide, tall }: Lens): Vec => [
  (mothX - pan[0]) * wide * mothZ,
  (mothY - pan[1]) * tall * mothZ,
  -mothZ,
];

/** Directions of the camera in the scene, once the view has swung by `turn`. */
export function facing({ position }: View, turn: number) {
  const length = Math.hypot(...position);
  const [x, y, z] = position.map((value) => value / length);
  const flat = Math.hypot(x, z);
  const around = Math.atan2(x, z) + turn;
  const [sin, cos] = [Math.sin(around), Math.cos(around)];
  return { right: [cos, 0, -sin] as Vec, up: [-y * sin, flat, -y * cos] as Vec, back: [flat * sin, y, flat * cos] as Vec };
}

const toScene = ({ right, up, back }: ReturnType<typeof facing>, [x, y, z]: Vec): Vec =>
  [0, 1, 2].map((i) => right[i] * x + up[i] * y + back[i] * z) as Vec;

const add = (a: Vec, b: Vec, times = 1) => a.map((value, i) => value + b[i] * times) as Vec;

/** The same angle, a whole number of turns away, that is closest to `to`. */
const near = (angle: number, to: number) => angle - Math.PI * 2 * Math.round((angle - to) / (Math.PI * 2));

export type Flight = ReturnType<typeof createFlight>;

/**
 * One flight, worked out from its points. The points say where the moth is on
 * screen and how far away. From that follow the way it takes through the
 * scene, the view that goes along more slowly, and where its nose points.
 * Everything depends on the scroll position alone.
 */
export function createFlight(track: Track, start: Reel["start"], view: View, seen: Lens, screen: number) {
  const { times } = track;
  const [from, to] = [times[0], times[times.length - 1]];
  const blank = () => ({ ...start });

  /** A step through the scene, in the directions of the camera. */
  const step = (a: Shot, b: Shot): Vec => {
    const [p, q] = [fromCamera(a, view, seen), fromCamera(b, view, seen)];
    const follow = (a.follow + b.follow) / 2;
    const side = 1 - FOLLOW.side * follow;
    return [(q[0] - p[0]) / side, (q[1] - p[1]) / side, (q[2] - p[2]) / (1 - FOLLOW.depth * follow)];
  };

  const heading = (time: number) => {
    const [x, y, z] = step(sample(track, time - REACH * screen, blank()), sample(track, time + REACH * screen, blank()));
    const length = Math.hypot(x, y, z);
    return length < 1e-5 ? null : { yaw: Math.atan2(x, y), pitch: Math.asin(z / length) * NOSE };
  };

  // On upright screens the view holds still, so there is no route to work out.
  const travels = track.shots.some(({ follow, swing }) => follow > 0 || swing !== 0);
  const route = travels ? travel() : holdStill();

  function holdStill() {
    const still = facing(view, 0);
    return {
      moth: (time: number) => add(view.position, toScene(still, fromCamera(sample(track, time, blank()), view, seen))),
      view: () => view.position,
    };
  }

  /** The view keeps the moth where the points want it on screen, while both move through the scene. */
  function travel() {
    const count = Math.ceil(((to - from) / screen) * DETAIL);
    const moths: Vec[] = [];
    const views: Vec[] = [];
    let before = sample(track, from, blank());
    for (let i = 0; i <= count; i++) {
      const shot = sample(track, from + ((to - from) * i) / count, blank());
      const seenAt = toScene(facing(view, shot.swing), fromCamera(shot, view, seen));
      const moved = toScene(facing(view, (before.swing + shot.swing) / 2), step(before, shot));
      const moth = i === 0 ? add(view.position, seenAt) : add(moths[i - 1], moved);
      moths.push(moth);
      views.push(add(moth, seenAt, -1));
      before = shot;
    }
    const read = (places: Vec[]) => (time: number) => {
      const at = Math.min(Math.max((time - from) / (to - from), 0), 1) * count;
      const i = Math.min(Math.floor(at), count - 1);
      return add(places[i], add(places[i + 1], places[i], -1), at - i);
    };
    return { moth: read(moths), view: read(views) };
  }

  return {
    from,

    /** The moth at one scroll position, its nose along its way as far as `lead` says. */
    shot(time: number, out: Shot) {
      sample(track, time, out);
      const ahead = out.lead > 0 && heading(time);
      if (!ahead) return out;
      const [a, b] = [heading(time - REACH * screen), heading(time + REACH * screen)];
      const turning = a && b ? near(b.yaw, a.yaw) - a.yaw : 0;
      const bank = Math.max(-BANK.most, Math.min(BANK.most, (BANK.rate * turning) / (2 * REACH)));
      const roll = -LEAN * Math.sin(ahead.yaw) + bank;
      out.yaw += (near(ahead.yaw, out.yaw) - out.yaw) * out.lead;
      out.pitch += (ahead.pitch - out.pitch) * out.lead;
      out.roll += (roll - out.roll) * out.lead;
      out.raise += Math.min(LIFT.most, Math.max(0, -ahead.pitch) * LIFT.rate) * out.lead;
      return out;
    },

    camera: (time: number): Camera => ({ position: route.view(time), turn: sample(track, time, blank()).swing }),

    /** The last places of the moth, newest first. */
    trail: (time: number) => Array.from({ length: TRAIL.count }, (_, i) => route.moth(time - i * TRAIL.gap * screen)),
  };
}
