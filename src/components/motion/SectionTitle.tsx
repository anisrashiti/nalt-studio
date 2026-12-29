"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { createRandom } from "@/scene/random";
import { inTurn, motionAllowed, ScrollTrigger } from "./gsap";

/** The characters of the moth, dark to bright. The last four are the letters of the name, see scene/glyphs.ts. */
const RAMP = [".", ":", "/", "^", "0", "1", "N", "A", "L", "T"] as const;
const LETTERS = RAMP.length - 4;

/** How much of the way in one character takes to brighten. The rest of it is waiting for its turn. */
const BRIGHTEN = 0.4;

/** Samples across and down for each character. */
const DETAIL = 4;

type Mark = { column: number; row: number; level: number; wait: number; shown: number };

/**
 * The title of a section, written in the characters of the moth. Nothing moves:
 * every character stays in its place and brightens from a dot, roughly from left
 * to right, while the title scrolls into view. Once it is there it stays there.
 *
 * The title itself is ordinary text. Screen readers read it, and it is visible
 * without a script. The canvas is drawn over it, from where the browser put
 * every letter. With less motion the word is there at once.
 */
export function SectionTitle({ children, className = "", ...props }: ComponentProps<"h2"> & { children: string }) {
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
      canvas.className = "pointer-events-none absolute top-0 left-0 max-w-none will-change-transform";
      const context = canvas.getContext("2d");
      if (!context) return () => {};

      let gone = false;
      let progress = moving ? 0 : 1;
      let marks: Mark[] = [];
      let cell = { width: 1, height: 1 };
      let glyphs: HTMLCanvasElement | undefined;

      /** Draws only the characters that changed, which keeps phones smooth. */
      const draw = () => {
        if (!glyphs) return;
        const { width, height } = cell;
        for (const mark of marks) {
          const { column, row, level, wait } = mark;
          const t = Math.min(1, (progress - wait * (1 - BRIGHTEN)) / BRIGHTEN);
          const next = t <= 0 ? -1 : Math.floor(t * level);
          if (next === mark.shown) continue;
          mark.shown = next;
          context.clearRect(column * width, row * height, width, height);
          if (next < 0) continue;
          const glyph = next < LETTERS ? next : LETTERS + ((column + row * 2) % 4);
          context.drawImage(glyphs, glyph * width, 0, width, height, column * width, row * height, width, height);
        }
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
        const columns = Math.ceil(box.width / w);
        const rows = Math.ceil(box.height / h) + 1;

        const sample = document.createElement("canvas");
        sample.width = columns * DETAIL;
        sample.height = rows * DETAIL;
        const pen = sample.getContext("2d", { willReadFrequently: true })!;
        pen.scale(DETAIL / w, DETAIL / h);
        pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        const { fontBoundingBoxAscent: ascent } = pen.measureText(children);
        const range = document.createRange();
        [...children].forEach((letter, index) => {
          if (letter === " ") return;
          range.setStart(text.firstChild!, index);
          range.setEnd(text.firstChild!, index + 1);
          const place = range.getBoundingClientRect();
          pen.fillText(letter, place.left - box.left, place.top - box.top + ascent);
        });

        const { data } = pen.getImageData(0, 0, sample.width, sample.height);
        const random = createRandom(1947);
        marks = [];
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
            const level = light > 0.7 ? LETTERS : Math.floor((light / 0.7) * LETTERS);
            marks.push({ column, row, level, wait: (column / columns) * 0.7 + random() * 0.3, shown: -1 });
          }
        }

        canvas.width = columns * cell.width;
        canvas.height = rows * cell.height;
        canvas.style.width = `${columns * w}px`;
        canvas.style.height = `${rows * h}px`;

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
        const show = (self: ScrollTrigger) => {
          if (self.progress <= progress) return;
          progress = self.progress;
          draw();
        };
        trigger = ScrollTrigger.create({ trigger: title, start: "top 95%", end: "top 60%", onUpdate: show, onRefresh: show });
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

  return (
    <h2 {...props} className={`relative type-section w-fit ${className}`}>
      <span ref={ref}>{children}</span>
    </h2>
  );
}
