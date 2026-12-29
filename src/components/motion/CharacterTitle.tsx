"use client";

import { useEffect, useRef } from "react";
import { createRandom } from "@/scene/random";
import { inTurn, motionAllowed, ScrollTrigger } from "./gsap";

/** The characters of the moth, dark to bright. The last four are the letters of the name, see scene/glyphs.ts. */
const RAMP = [".", ":", "/", "^", "0", "1", "N", "A", "L", "T"] as const;
const LETTERS = RAMP.length - 4;

/** How much of the way in one character takes. The rest of it is waiting for its turn. */
const FLIGHT = 0.45;

type Piece = { column: number; row: number; level: number; wait: number; right: number; up: number; sway: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * A section title written in the characters of the moth. The moth has just left
 * through the top right corner, and what it leaves behind falls from there and
 * settles into the word while the page scrolls.
 *
 * The title itself is ordinary text. It keeps its place, screen readers read
 * it, and it stays visible without a script. The canvas is drawn over it, from
 * where the browser put every letter. With less motion the word is there at once.
 */
export function CharacterTitle({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const text = ref.current;
    const title = text?.parentElement;
    if (!text || !title) return;
    const moving = motionAllowed();

    return inTurn(() => {
      const canvas = document.createElement("canvas");
      canvas.ariaHidden = "true";
      // In a layer of its own, so the page around it is not painted again with every change.
      canvas.className = "pointer-events-none absolute max-w-none will-change-transform";
      const context = canvas.getContext("2d");
      if (!context) return () => {};

      let gone = false;
      let progress = moving ? 0 : 1;
      let pieces: Piece[] = [];
      let grid = new Int8Array();
      let shown = new Int8Array();
      let columns = 0;
      let cell = { width: 1, height: 1 };
      let glyphs: HTMLCanvasElement | undefined;
      let drawn = -1;

      const draw = () => {
        if (!glyphs || drawn === progress) return;
        drawn = progress;
        grid.fill(-1);
        for (const { column, row, level, wait, right, up, sway } of pieces) {
          const t = clamp((progress - wait * (1 - FLIGHT)) / FLIGHT);
          if (t === 0) continue;
          const left = (1 - t) ** 2;
          const x = Math.round(column + right * left + sway * Math.sin(t * Math.PI));
          const at = Math.round(row - up * left) * columns + x;
          if (x < 0 || x >= columns || at < 0 || at >= grid.length) continue;
          // It is dust on the way, and becomes a letter when it lands.
          grid[at] = Math.max(grid[at], t === 1 ? level : Math.min(level, Math.floor(t * LETTERS)));
        }
        // Only what changed since the last frame, which keeps phones smooth.
        const { width, height } = cell;
        grid.forEach((level, index) => {
          if (level === shown[index]) return;
          shown[index] = level;
          const column = index % columns;
          const row = (index - column) / columns;
          context.clearRect(column * width, row * height, width, height);
          if (level < 0) return;
          const glyph = level < LETTERS ? level : LETTERS + ((column + row * 2) % 4);
          context.drawImage(glyphs!, glyph * width, 0, width, height, column * width, row * height, width, height);
        });
      };

      const build = () => {
        const style = getComputedStyle(title);
        const ratio = Math.min(devicePixelRatio, 2);
        const size = Number.parseFloat(style.fontSize);
        const box = title.getBoundingClientRect();
        // The two sizes of the characters of the moth, see CELLS in scene/player.ts. Smaller titles need the finer one.
        const [wide, tall] = size < 170 ? [4, 7] : [6, 10];
        cell = { width: Math.round(wide * ratio), height: Math.round(tall * ratio) };
        const [w, h] = [cell.width / ratio, cell.height / ratio];
        const above = moving ? Math.ceil((innerHeight * 0.4) / h) : 1;
        // Never wider than the page, which would then scroll sideways.
        columns = Math.floor(document.documentElement.clientWidth / w);
        const rows = above + Math.ceil(box.height / h) + 2;
        const top = box.top - above * h;

        // The word, four by four samples for each character.
        const DETAIL = 4;
        const sample = document.createElement("canvas");
        sample.width = columns * DETAIL;
        sample.height = rows * DETAIL;
        const pen = sample.getContext("2d", { willReadFrequently: true })!;
        pen.scale(DETAIL / w, DETAIL / h);
        pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        const { fontBoundingBoxAscent: ascent } = pen.measureText(children);
        const node = text.firstChild!;
        const range = document.createRange();
        [...children].forEach((letter, index) => {
          if (letter === " ") return;
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          const place = range.getBoundingClientRect();
          pen.fillText(letter, place.left, place.top - top + ascent);
        });

        const { data } = pen.getImageData(0, 0, sample.width, sample.height);
        const random = createRandom(1947);
        pieces = [];
        grid = new Int8Array(columns * rows);
        shown = new Int8Array(columns * rows).fill(-1);
        for (let row = 0; row < rows; row++) {
          for (let column = 0; column < columns; column++) {
            let light = 0;
            for (let y = 0; y < DETAIL; y++) {
              for (let x = 0; x < DETAIL; x++) {
                light += data[((row * DETAIL + y) * sample.width + column * DETAIL + x) * 4 + 3];
              }
            }
            light /= 255 * DETAIL * DETAIL;
            if (light < 0.12) continue;
            const across = (column * w - box.left) / box.width;
            pieces.push({
              column,
              row,
              level: light > 0.7 ? LETTERS : Math.floor((light / 0.7) * LETTERS),
              wait: clamp(across * 0.55 + random() * 0.45),
              right: (0.15 + random() * 0.45) * columns,
              up: (0.3 + random() * 0.7) * above,
              sway: (random() - 0.5) * 14,
            });
          }
        }

        canvas.width = columns * cell.width;
        canvas.height = rows * cell.height;
        canvas.style.width = `${columns * w}px`;
        canvas.style.height = `${rows * h}px`;
        canvas.style.left = `${-box.left}px`;
        canvas.style.top = `${-above * h}px`;

        glyphs = document.createElement("canvas");
        glyphs.width = cell.width * RAMP.length;
        glyphs.height = cell.height;
        const ink = glyphs.getContext("2d")!;
        const root = getComputedStyle(document.documentElement);
        const height = Math.min(cell.width / 0.6, cell.height * 1.05);
        ink.font = `500 ${height}px ${root.getPropertyValue("--font-jetbrains-mono")}`;
        ink.textAlign = "center";
        ink.fillStyle = style.color;
        RAMP.forEach((glyph, index) => {
          ink.globalAlpha = 0.45 + 0.55 * Math.min(1, index / LETTERS);
          ink.fillText(glyph, (index + 0.5) * cell.width, cell.height * 0.5 + height * 0.36);
        });
        drawn = -1;
        draw();
      };

      let trigger: ScrollTrigger | undefined;
      let observer: ResizeObserver | undefined;
      const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono");
      Promise.all([document.fonts.load(`500 12px ${mono}`), document.fonts.ready]).then(() => {
        if (gone) return;
        build();
        title.append(canvas);
        text.style.opacity = "0";
        let width = title.offsetWidth;
        observer = new ResizeObserver(() => {
          if (title.offsetWidth === width) return;
          width = title.offsetWidth;
          build();
        });
        observer.observe(title);
        if (!moving) return;
        trigger = ScrollTrigger.create({
          trigger: title,
          start: "top 92%",
          end: "top 40%",
          onUpdate: (self) => {
            progress = self.progress;
            draw();
          },
          onRefresh: (self) => {
            progress = self.progress;
            draw();
          },
        });
      });

      return () => {
        gone = true;
        trigger?.kill();
        observer?.disconnect();
        canvas.remove();
        text.style.opacity = "";
      };
    });
  }, [children]);

  return <span ref={ref}>{children}</span>;
}
