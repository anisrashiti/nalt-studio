import type { Look, Page, Player } from "./player";
import type { Font, FromWorker, ToWorker } from "./player.worker";

/** The files behind a font of the page. A worker has to load its fonts itself. */
function fontFiles(fontFamily: string): Font[] {
  const name = (family: string) => family.split(",")[0].replace(/["']/g, "").trim();
  return [...document.styleSheets].flatMap((sheet) =>
    [...sheet.cssRules].flatMap((rule) => {
      if (!(rule instanceof CSSFontFaceRule)) return [];
      const read = (property: string) => rule.style.getPropertyValue(property);
      if (name(read("font-family")) !== name(fontFamily)) return [];
      const source = read("src").replace(/url\(["']?([^"')]+)["']?\)/g, (_, url) => `url("${new URL(url, sheet.href ?? location.href)}")`);
      const descriptors = { weight: read("font-weight"), unicodeRange: read("unicode-range") };
      return [{ family: name(fontFamily), source, descriptors }];
    }),
  );
}

/**
 * Runs the scene in a worker, so that loading and drawing it never hold up
 * scrolling. Gives null where the browser cannot do that, with the canvas untouched.
 */
export async function createWorkerPlayer(
  canvas: HTMLCanvasElement,
  look: Look,
  page: () => Page,
  onLost: () => void,
): Promise<Player | null> {
  if (!("OffscreenCanvas" in window) || !("transferControlToOffscreen" in canvas)) return null;
  const worker = new Worker(new URL("./player.worker.ts", import.meta.url), { type: "module" });
  const answer = () =>
    new Promise<FromWorker>((resolve) => {
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = () => resolve("failed");
    });
  const send = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer);

  if ((await answer()) !== "ready") {
    worker.terminate();
    return null;
  }
  const offscreen = canvas.transferControlToOffscreen();
  send({ start: { canvas: offscreen, look, fonts: fontFiles(look.fontFamily) }, page: page() }, [offscreen]);
  if ((await answer()) !== "started") {
    worker.terminate();
    throw new Error("The scene failed in its worker.");
  }
  worker.onmessage = onLost;
  return {
    update: (next) => send({ page: next }),
    dispose: () => worker.terminate(),
  };
}
