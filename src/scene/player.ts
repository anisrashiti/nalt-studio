import { createStage } from "./stage";
import type { SceneState } from "./state";

const CELLS = { large: [6, 10], small: [4, 7] } as const;

/** This many slow frames out of the last hundred ask for fewer characters. */
const SLOW = { frame: 1 / 40, limit: 60 };

/** What the scene needs to know about the page. Plain values, so it can be sent to a worker. */
export type Page = { state: SceneState; width: number; height: number; pixelRatio: number; hidden: boolean };

export type Look = {
  fontFamily: string;
  colours: { background: string; ink: string; signal: string };
};

export type Player = { update(page: Page): void; dispose(): void };

/**
 * Loads the scene, draws the first frame, and after that draws only while the
 * moth is on screen. It never touches the document, so it runs in a worker as
 * well as in the page.
 */
export async function createPlayer(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  look: Look,
  model: Promise<ArrayBuffer>,
  first: Page,
  onLost: () => void,
): Promise<Player> {
  const stage = await createStage({ canvas, model, ...look });
  let page = first;
  let request = 0;
  let last = 0;
  let detail = 1;
  let slow = 0;

  const fit = () => {
    const { width, height, pixelRatio } = page;
    const [w, h] = width < 768 ? CELLS.small : CELLS.large;
    stage.setSize({ width, height, pixelRatio, cell: [w / detail, h / detail] });
  };

  const resize = () => {
    fit();
    // Resizing empties the canvas, so fill it again before the browser paints.
    stage.render(page.state, 0);
  };

  const frame = (now: number) => {
    request = 0;
    if (page.hidden) return;
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    slow = slow * 0.99 + (delta > SLOW.frame ? 1 : 0);
    if (slow > SLOW.limit && detail > 0.7) {
      detail -= 0.15;
      slow = 0;
      resize();
    }
    stage.render(page.state, delta);
    // It stops on an empty frame, so it never comes back with an old picture.
    if (page.state.shot.visible > 0) request = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (request || page.hidden || page.state.shot.visible === 0) return;
    stage.reset();
    last = 0;
    request = requestAnimationFrame(frame);
  };

  canvas.addEventListener("webglcontextlost", onLost);
  fit();
  await stage.prepare(page.state);
  resize();
  wake();

  return {
    update(next) {
      const resized = next.width !== page.width || next.height !== page.height || next.pixelRatio !== page.pixelRatio;
      page = next;
      if (resized) resize();
      wake();
    },
    dispose() {
      cancelAnimationFrame(request);
      canvas.removeEventListener("webglcontextlost", onLost);
      stage.dispose();
    },
  };
}
