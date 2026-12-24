import type { Look, Page, Player } from "./player";
import type { Font, FromWorker, ToWorker } from "./player.worker";

/** How long the worker may take, in milliseconds: to say what it can do, and to load the scene. */
const PATIENCE = { answer: 6_000, start: 25_000 };

/** The rules of a stylesheet. None for a sheet from another origin, which a page may not read. */
function rules(sheet: CSSStyleSheet): CSSRule[] {
  try {
    return [...sheet.cssRules];
  } catch {
    return [];
  }
}

/** The files behind a font of the page. A worker has to load its fonts itself. */
function fontFiles(fontFamily: string): Font[] {
  const name = (family: string) => family.split(",")[0].replace(/["']/g, "").trim();
  return [...document.styleSheets].flatMap((sheet) =>
    rules(sheet).flatMap((rule) => {
      if (!(rule instanceof CSSFontFaceRule)) return [];
      const read = (property: string) => rule.style.getPropertyValue(property);
      if (name(read("font-family")) !== name(fontFamily)) return [];
      const source = read("src").replace(/url\(["']?([^"')]+)["']?\)/g, (_, url) => `url("${new URL(url, sheet.href ?? location.href)}")`);
      const descriptors = { weight: read("font-weight"), unicodeRange: read("unicode-range") };
      return [{ family: name(fontFamily), source, descriptors }];
    }),
  );
}

/** Some browsers and content rules refuse to make a worker, and throw. */
function openWorker() {
  try {
    return new Worker(new URL("./player.worker.ts", import.meta.url), { type: "module" });
  } catch {
    return null;
  }
}

/**
 * Runs the scene in a worker, so that loading and drawing it never hold up
 * scrolling. Gives null while the canvas is untouched, so the page can draw
 * instead. Once the worker has the canvas, a failure or a long silence throws.
 */
export async function createWorkerPlayer(
  canvas: HTMLCanvasElement,
  look: Look,
  page: () => Page,
  onLost: () => void,
): Promise<Player | null> {
  if (!("OffscreenCanvas" in window) || !("transferControlToOffscreen" in canvas)) return null;
  const worker = openWorker();
  if (!worker) return null;
  const answer = (patience: number) =>
    new Promise<FromWorker>((resolve) => {
      const timer = setTimeout(() => resolve("failed"), patience);
      const settle = (message: FromWorker) => {
        clearTimeout(timer);
        resolve(message);
      };
      worker.onmessage = ({ data }) => settle(data);
      worker.onerror = () => settle("failed");
    });
  const send = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer);

  if ((await answer(PATIENCE.answer)) !== "ready") {
    worker.terminate();
    return null;
  }
  const fonts = fontFiles(look.fontFamily);
  const offscreen = canvas.transferControlToOffscreen();
  send({ start: { canvas: offscreen, look, fonts }, page: page() }, [offscreen]);
  if ((await answer(PATIENCE.start)) !== "started") {
    worker.terminate();
    throw new Error("The scene failed in its worker.");
  }
  worker.onmessage = onLost;
  return {
    update: (next) => send({ page: next }),
    dispose: () => worker.terminate(),
  };
}
