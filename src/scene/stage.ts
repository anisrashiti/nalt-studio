import { Euler, MathUtils, Matrix4, Object3D, PerspectiveCamera, Quaternion, Scene, Vector3 } from "three";
import { CHARACTERS, STAND } from "./landing";
import { loadMoth } from "./moth";
import { createDust, createPlace } from "./place";
import { pause } from "./pause";
import { createCharacterRenderer, PATCH, type CharacterRendererOptions, type Patch, type Size } from "./renderer";
import { facing, fromCamera, lens } from "./path";
import type { SceneState, Shot } from "./state";

/** The clip raises the wings above flat. This brings them level. */
const LEVEL = -0.25;

/** Turns the model head up, with its back to the camera. */
const FACING = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, Math.PI, 0, "YXZ"));

/** The wing beat: how deep it goes, and how many times a second. */
const BEAT = {
  sitting: { depth: 0.12, pace: 0.17 },
  hovering: { depth: 0.55, pace: 1.1 },
  travelling: { depth: 0.8, pace: 3 },
};

/** How much brighter the moth gets for every unit nearer to the view. */
const RELIEF = 0.75;

/** On a led path the beat is this much shallower, so the wings never turn into a line. */
const CALM = 0.45;

/** Screens a second at which the wings beat fastest. */
const FULL_SPEED = 0.9;

/**
 * The small moth of the landing. Its characters are `shape` times as high as
 * wide. Its legs and antennae are thicker by `swell`, or they would get lost.
 * `sole` is how far the toes go on below their last joint, and `loose` how much
 * the folded wings still move. In scene units.
 */
const SMALL = { shape: 1.5, swell: 0.006, sole: 0.03, loose: 0.55 };

/** Builds the whole 3D scene. This is the only entry to Three.js. */
export async function createStage(options: CharacterRendererOptions & { model: Promise<ArrayBuffer> }) {
  const moth = await loadMoth(await options.model);
  await pause();
  const characters = createCharacterRenderer(options);
  await pause();
  const place = createPlace();
  const dust = createDust();
  const scene = new Scene().add(moth.root, place.root, dust.points);
  const camera = new PerspectiveCamera(35, 1, 0.05, 80);
  const [at, sky, behind] = [new Vector3(), new Vector3(), new Vector3()];
  const basis = new Matrix4();
  const turn = new Euler();
  const seat = { position: new Vector3(), quaternion: new Quaternion() };
  /** The first line of the note, for the feet of the small moth. */
  const ledge = new Object3D();
  const level = new Matrix4();
  let grid = { width: 1, height: 1 };
  let size = { width: 1, height: 1 };
  let patch: Patch | null = null;
  let time = 0;
  let beats = 0;
  let effort = 0;
  let before = { x: 0, y: 0 };

  /**
   * How hard the moth is flying, 0 to 1, from how fast it moves on screen. It
   * eases off when scrolling stops, wherever on the path that is.
   */
  const fly = ({ mothX: x, mothY: y }: Shot, delta: number) => {
    if (delta > 0) {
      const speed = Math.hypot((x - before.x) * camera.aspect, y - before.y) / delta;
      const wanted = Math.min(1, speed / FULL_SPEED);
      effort = MathUtils.damp(effort, wanted, wanted > effort ? 9 : 2.2, delta);
    }
    before = { x, y };
    return effort;
  };

  /**
   * Draws only a small area around the moth. The moth is always in the middle
   * of the view there, so it looks the same wherever on the screen it is.
   */
  const frameSmall = ({ mothX, mothY, mothZ }: Shot, wide: number): Patch => {
    const unit = size.width / (wide * mothZ);
    const cell: Patch["cell"] = [(2 * unit) / CHARACTERS, (2 * unit * SMALL.shape) / CHARACTERS];
    const [width, height] = [PATCH.columns * cell[0], PATCH.rows * cell[1]];
    camera.setViewOffset(size.width, size.height, (size.width - width) / 2, (size.height - height) / 2, width, height);
    return { left: (mothX + 0.5) * size.width - width / 2, top: (0.5 - mothY) * size.height - height / 2, cell };
  };

  /** Lays the ledge under the feet: they stand side by side on one line across the screen, however the body is turned. */
  const layLedge = () => {
    ledge.matrixWorld.compose(seat.position, seat.quaternion, ledge.scale);
    const { elements: up } = level.multiplyMatrices(camera.matrixWorldInverse, ledge.matrixWorld);
    const [across, back, ahead] = [up[1], up[5], up[9]];
    level.set(1, 0, 0, 0, -across / back, 0, -ahead / back, (SMALL.sole - STAND) / back, 0, 0, 1, 0, 0, 0, 0, 1);
    ledge.matrixWorld.multiply(level);
  };

  /** Puts the camera, the moth and the lights where the shot wants them. */
  const arrange = (state: SceneState, delta: number) => {
    const { view, camera: now, shot, perch, aspect, small } = state;
    // Lets scripts/flight.mjs and scripts/heading.mjs measure the moth. Not in the production build.
    if (process.env.NODE_ENV !== "production") Object.assign(globalThis, { __flight: { root: moth.root, camera, state } });
    time += delta;
    const [panX, panY] = view.pan;
    const screen = small ? size : grid;
    const seen = lens(view, aspect, screen.width / screen.height);
    camera.fov = MathUtils.radToDeg(Math.atan(seen.tall / 2)) * 2;
    if (small) patch = frameSmall(shot, seen.wide);
    else {
      patch = null;
      camera.setViewOffset(grid.width, grid.height, -panX * grid.width, panY * grid.height, grid.width, grid.height);
    }

    const look = (position: SceneState["camera"]["position"], swing: number) => {
      const { right, up, back } = facing(view, swing);
      camera.position.set(...position);
      camera.quaternion.setFromRotationMatrix(basis.makeBasis(at.set(...right), sky.set(...up), behind.set(...back)));
      camera.updateMatrixWorld();
    };

    /** Where the moth of a shot is in the scene. The small one is in the middle of its view, and its ledge beside that. */
    const onScreen = (out: Vector3, spot: Shot) => {
      if (small) out.set((spot.mothX - shot.mothX) * seen.wide * spot.mothZ, (spot.mothY - shot.mothY) * seen.tall * spot.mothZ, -spot.mothZ);
      else out.set(...fromCamera(spot, view, seen));
      return camera.localToWorld(out);
    };

    const turned = (out: Quaternion, pitch: number, roll: number, yaw: number) =>
      out.setFromEuler(turn.set(pitch, roll, -yaw, "ZXY")).premultiply(camera.quaternion).multiply(FACING);

    // The branch grows where the moth sits in the first picture.
    look(view.position, 0);
    onScreen(seat.position, perch);
    turned(seat.quaternion, perch.pitch, perch.roll, perch.yaw);
    if (small) layLedge();

    look(now.position, now.turn);

    // In the air the moth never hangs still: it drifts, bobs and sways a little.
    const drift = small ? 0 : shot.air;
    const bob = 0.011 * Math.sin(time * 1.7) + 0.004 * Math.sin(time * 2.9);
    const adrift = { ...shot, mothX: shot.mothX + 0.007 * Math.sin(time * 0.9) * drift, mothY: shot.mothY + bob * drift };
    onScreen(moth.root.position, adrift);
    turned(
      moth.root.quaternion,
      shot.pitch + 0.03 * Math.sin(time * 1.3) * drift,
      shot.roll + 0.06 * Math.sin(time * 0.8) * drift,
      shot.yaw - 0.03 * Math.sin(time * 0.6) * drift,
    );

    moth.shade(shot.mothZ, RELIEF * shot.lead);
    moth.swell(small ? SMALL.swell : 0);

    const speed = fly(shot, delta);
    place.arrange({ seat, moth: moth.root.position, height: shot.branch, light: shot.place, shed: shot.shed, rush: speed * shot.air, time });
    const { sitting, hovering, travelling } = BEAT;
    const depth = MathUtils.lerp(sitting.depth, MathUtils.lerp(hovering.depth, travelling.depth, speed), shot.air) * (1 - CALM * shot.lead);
    beats += delta * MathUtils.lerp(sitting.pace, MathUtils.lerp(hovering.pace, travelling.pace, speed), shot.air);

    // Slow breathing, and now and then a twitch, while the page is still.
    const breath = Math.sin(time * 1.1) * 0.025;
    const twitch = 0.07 * Math.max(0, Math.sin(time * 0.83)) ** 24 * Math.sin(time * 34);
    const spread = small ? Math.max(SMALL.loose, 1 - shot.fold) : 1 - shot.fold;
    const beat = (0.5 - 0.5 * Math.cos(beats * Math.PI * 2)) ** 1.6 * depth * spread;
    moth.pose({
      clock: 0.45 * beat,
      fold: shot.fold,
      lift: LEVEL + shot.raise + (breath + twitch) * spread,
      twitch: time * 1.7,
      perch: small ? ledge : place.perch,
      grip: shot.grip,
      tiptoe: small,
    });
    dust.update(time, small ? 0 : spread * Math.min(1, shot.place + (1 - shot.lead)), state.trail);
  };

  return {
    setSize(wanted: Size) {
      size = wanted;
      grid = characters.setSize(wanted);
    },

    /** Call once after setSize, before the first render. */
    prepare(state: SceneState) {
      arrange(state, 0);
      return characters.prepare(scene, camera);
    },

    render(state: SceneState, delta: number) {
      arrange(state, delta);
      characters.render(scene, camera, { delta, motion: effort, visible: state.shot.visible, quiet: state.quiet, patch });
    },

    reset: characters.reset,

    dispose() {
      moth.dispose();
      place.dispose();
      dust.dispose();
      characters.dispose();
    },
  };
}

export type Stage = Awaited<ReturnType<typeof createStage>>;
