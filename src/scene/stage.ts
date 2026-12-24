import { Euler, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Scene, Vector3 } from "three";
import { loadMoth } from "./moth";
import { createDust, createPlace } from "./place";
import { pause } from "./pause";
import { createCharacterRenderer, type CharacterRendererOptions, type Size } from "./renderer";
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

/** Builds the whole 3D scene. This is the only entry to Three.js. */
export async function createStage(options: CharacterRendererOptions & { model: string }) {
  const moth = await loadMoth(options.model);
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
  let grid = { width: 1, height: 1 };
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

  /** Puts the camera, the moth and the lights where the shot wants them. */
  const arrange = (state: SceneState, delta: number) => {
    const { view, camera: now, shot, perch, aspect } = state;
    // Lets scripts/flight.mjs and scripts/heading.mjs measure the moth. Not in the production build.
    if (process.env.NODE_ENV !== "production") Object.assign(globalThis, { __flight: { root: moth.root, camera, state } });
    time += delta;
    const [panX, panY] = view.pan;
    const seen = lens(view, aspect, camera.aspect);
    camera.fov = MathUtils.radToDeg(Math.atan(seen.tall / 2)) * 2;
    camera.setViewOffset(grid.width, grid.height, -panX * grid.width, panY * grid.height, grid.width, grid.height);

    const look = (position: SceneState["camera"]["position"], swing: number) => {
      const { right, up, back } = facing(view, swing);
      camera.position.set(...position);
      camera.quaternion.setFromRotationMatrix(basis.makeBasis(at.set(...right), sky.set(...up), behind.set(...back)));
      camera.updateMatrixWorld();
    };

    /** Where the moth of a shot is in the scene. */
    const onScreen = (out: Vector3, spot: Shot) => camera.localToWorld(out.set(...fromCamera(spot, view, seen)));

    const turned = (out: Quaternion, pitch: number, roll: number, yaw: number) =>
      out.setFromEuler(turn.set(pitch, roll, -yaw, "ZXY")).premultiply(camera.quaternion).multiply(FACING);

    // The branch grows where the moth sits in the first picture.
    look(view.position, 0);
    onScreen(seat.position, perch);
    turned(seat.quaternion, perch.pitch, perch.roll, perch.yaw);

    look(now.position, now.turn);

    // In the air the moth never hangs still: it drifts, bobs and sways a little.
    const drift = shot.air;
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

    const speed = fly(shot, delta);
    place.arrange({ seat, moth: moth.root.position, height: shot.branch, light: shot.place, shed: shot.shed, clearing: 0.75 * shot.lead, rush: speed * shot.air, time });
    const { sitting, hovering, travelling } = BEAT;
    const depth = MathUtils.lerp(sitting.depth, MathUtils.lerp(hovering.depth, travelling.depth, speed), shot.air) * (1 - CALM * shot.lead);
    beats += delta * MathUtils.lerp(sitting.pace, MathUtils.lerp(hovering.pace, travelling.pace, speed), shot.air);

    // Slow breathing, and now and then a twitch, while the page is still.
    const breath = Math.sin(time * 1.1) * 0.025;
    const twitch = 0.07 * Math.max(0, Math.sin(time * 0.83)) ** 24 * Math.sin(time * 34);
    const spread = 1 - shot.fold;
    const beat = (0.5 - 0.5 * Math.cos(beats * Math.PI * 2)) ** 1.6 * depth * spread;
    moth.pose({
      clock: 0.45 * beat,
      fold: shot.fold,
      lift: LEVEL + shot.raise + (breath + twitch) * spread,
      twitch: time * 1.7,
      perch: place.perch,
      grip: shot.grip,
    });
    dust.update(time, spread * Math.min(1, shot.place + (1 - shot.lead)), state.trail);
  };

  return {
    setSize(size: Size) {
      grid = characters.setSize(size);
      camera.aspect = grid.width / grid.height;
    },

    /** Call once after setSize, before the first render. */
    prepare(state: SceneState) {
      arrange(state, 0);
      return characters.prepare(scene, camera);
    },

    render(state: SceneState, delta: number) {
      arrange(state, delta);
      characters.render(scene, camera, { delta, motion: effort, visible: state.shot.visible, quiet: state.quiet });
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
