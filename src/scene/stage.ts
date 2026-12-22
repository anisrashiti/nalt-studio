import { MathUtils, PerspectiveCamera, Scene, Vector3 } from "three";
import { loadMoth } from "./moth";
import { createDust, createPlace } from "./place";
import { pause } from "./pause";
import { createCharacterRenderer, type CharacterRendererOptions, type Size } from "./renderer";
import type { SceneState } from "./state";

/** The clip raises the wings above flat. This brings them level. */
const LEVEL = -0.25;

/** The folded moth in scene units: how tall it is, and its middle above the thorax. */
const FOLDED = { height: 0.98, middle: -0.2 };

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
  const landing = new Vector3();
  let grid = { width: 1, height: 1 };
  let screenHeight = 1;
  let time = 0;
  let beats = 0;

  /** Puts the camera, the moth and the lights where the shot wants them. */
  const arrange = ({ shot, aspect, target }: SceneState, delta: number) => {
    time += delta;
    beats += delta * shot.pace;

    const angle = Math.tan(MathUtils.degToRad(shot.fov / 2)) * Math.max(1, aspect / camera.aspect);
    camera.fov = MathUtils.radToDeg(Math.atan(angle)) * 2;
    camera.position.set(shot.camX, shot.camY, shot.camZ);
    camera.lookAt(shot.lookX, shot.lookY, shot.lookZ);
    camera.setViewOffset(grid.width, grid.height, -shot.panX * grid.width, shot.panY * grid.height, grid.width, grid.height);
    camera.updateMatrixWorld();

    moth.root.position.set(shot.mothX, shot.mothY, shot.mothZ);
    moth.root.rotation.set(shot.pitch, shot.yaw, shot.roll, "YXZ");
    if (shot.land > 0 && target) {
      // Find the spot in front of the camera where the folded moth covers the
      // chevron exactly. The grid starts at the bottom left of the screen.
      const distance = (FOLDED.height * grid.height) / (target.height * 2 * angle);
      const unit = (2 * angle * distance) / grid.height;
      landing.set(
        (target.x + target.width / 2 - grid.width / 2) * unit,
        (screenHeight - target.y - target.height / 2 - grid.height / 2) * unit - FOLDED.middle,
        -distance,
      );
      moth.root.position.lerp(camera.localToWorld(landing), shot.land);
    }

    // Slow breathing, and now and then a twitch, while the page is still.
    const breath = Math.sin(time * 1.1) * 0.025;
    const twitch = 0.07 * Math.max(0, Math.sin(time * 0.83)) ** 24 * Math.sin(time * 34);
    const idle = (breath + twitch) * (1 - shot.fold);
    const beat = (0.5 - 0.5 * Math.cos(beats * Math.PI * 2)) ** 1.6 * shot.beat;
    moth.pose({ clock: 0.45 * beat, fold: shot.fold, lift: LEVEL + idle, twitch: time * 1.7 });

    moth.light(shot.light);
    place.light(shot.place);
    dust.points.position.copy(moth.root.position);
    dust.update(time, shot.light * Math.min(1, shot.beat * 2.5) * (1 - shot.land));
  };

  return {
    setSize(size: Size) {
      grid = characters.setSize(size);
      screenHeight = size.height;
      camera.aspect = grid.width / grid.height;
    },

    /** Call once after setSize, before the first render. */
    prepare(state: SceneState) {
      arrange(state, 0);
      return characters.prepare(scene, camera);
    },

    render(state: SceneState, delta: number) {
      arrange(state, delta);
      characters.render(scene, camera, delta, state.shot.visible, state.quiet);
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
