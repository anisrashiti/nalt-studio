import { CanvasTexture, NearestFilter } from "three";

/** Dark to bright. The last four are the letters of the name. */
const RAMP = [" ", ".", ":", "/", "^", "0", "1", "N", "A", "L", "T"] as const;

export const LETTER_LEVEL = RAMP.length - 4;

/** One row of characters, each exactly one cell of device pixels. */
export function createGlyphAtlas(cellWidth: number, cellHeight: number, fontFamily: string) {
  const width = cellWidth * RAMP.length;
  const canvas = "document" in globalThis ? document.createElement("canvas") : new OffscreenCanvas(width, cellHeight);
  canvas.width = width;
  canvas.height = cellHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D | null;
  if (!context) throw new Error("No 2D canvas for the glyph atlas");

  context.fillStyle = "white";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  // JetBrains Mono is 0.6em wide, so this fills the cell without touching.
  const size = Math.min(cellWidth / 0.6, cellHeight * 1.05);
  context.font = `500 ${size}px ${fontFamily}`;
  RAMP.forEach((glyph, index) => {
    context.fillText(glyph, (index + 0.5) * cellWidth, cellHeight * 0.5 + size * 0.36);
  });

  const texture = new CanvasTexture(canvas);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}
