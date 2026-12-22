import { PerspectiveCamera, Scene } from "three";
import { loadMoth } from "./moth";
import { createDust, createPlace } from "./place";
import { createCharacterRenderer, type CharacterRendererOptions, type Size } from "./renderer";
import type { SceneState } from "./state";

/** Builds the whole 3D scene. This is the only entry to Three.js. */
export async function createStage(options: CharacterRendererOptions & { model: string }) {
  const moth = await loadMoth(options.model);
  const characters = createCharacterRenderer(options);
  const place = createPlace();
  const dust = createDust();
  const scene = new Scene().add(moth.root, place.root, dust.points);
  const camera = new PerspectiveCamera(35, 1, 0.05, 80);
  let grid = { width: 1, height: 1 };

  return {
    setSize(size: Size) {
      grid = characters.setSize(size);
      camera.aspect = grid.width / grid.height;
    },

    render(state: SceneState, delta: number, clock: { time: number; wings: number; lift: number; twitch: number }) {
      const { shot } = state;
      camera.fov = shot.fov;
      camera.position.set(shot.camX, shot.camY, shot.camZ);
      camera.lookAt(shot.lookX, shot.lookY, shot.lookZ);
      camera.setViewOffset(grid.width, grid.height, -shot.panX * grid.width, shot.panY * grid.height, grid.width, grid.height);
      moth.root.position.set(shot.mothX, shot.mothY, shot.mothZ);
      moth.root.rotation.set(shot.pitch, shot.yaw, shot.roll, "YXZ");
      dust.points.position.copy(moth.root.position);
      dust.update(clock.time, shot.light * Math.min(1, shot.beat));
      place.light(shot.place);
      moth.light(shot.light);
      moth.pose({ clock: clock.wings, fold: shot.fold, lift: clock.lift, twitch: clock.twitch });
      characters.render(scene, camera, delta, state.visible, state.quiet);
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
