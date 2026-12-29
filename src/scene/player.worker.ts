import { fetchModel } from "./model";
import type { Look, Page, Player } from "./player";
import { webglIsFast } from "./webgl";

export type Font = { family: string; source: string; descriptors: FontFaceDescriptors };
export type ToWorker = { start?: { canvas: OffscreenCanvas; look: Look; fonts: Font[] }; page: Page };
export type FromWorker = "ready" | "unable" | "started" | "failed";

/** TypeScript only knows `self` as a window here. */
const scope = self as unknown as {
  fonts: FontFaceSet;
  postMessage(message: FromWorker): void;
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
};

const able = "fonts" in scope && "requestAnimationFrame" in scope && webglIsFast(new OffscreenCanvas(1, 1));
// Three.js and the model load side by side, while the page is still handing over the canvas.
const scene = able ? import("./player") : null;
const model = able ? fetchModel() : null;
// If it fails, start() reports it.
model?.catch(() => {});

let page: Page;
let player: Player | undefined;

const fail = (error: unknown) => {
  console.warn("The moth stopped.", error);
  scope.postMessage("failed");
};

async function start({ canvas, look, fonts }: NonNullable<ToWorker["start"]>) {
  for (const { family, source, descriptors } of fonts) scope.fonts.add(new FontFace(family, source, descriptors));
  const [{ createPlayer }] = await Promise.all([scene!, scope.fonts.load(`500 12px ${look.fontFamily}`)]);
  player = await createPlayer(canvas, look, model!, page, () => fail("The graphics card dropped it."));
  // The page may have scrolled in the meantime.
  player.update(page);
  scope.postMessage("started");
}

scope.onmessage = ({ data }) => {
  page = data.page;
  if (data.start) start(data.start).catch(fail);
  else player?.update(page);
};

scope.postMessage(able ? "ready" : "unable");
