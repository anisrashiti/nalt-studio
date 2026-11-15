"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/ui/Logo";

/*
 * "Runway" intro, ported from reference/runway-intro.html.
 * Same sequence, timings (ms at 1x) and easings as the reference:
 *
 *   0     -> ~1150  grid of small chevrons lights up orange, row by row from
 *                   the bottom, centre column first
 *   ~1150 -> ~1800  the chevrons collapse into the centre and fade
 *   1500  -> 2000   the logo chevron draws in at the centre
 *   1950  -> 2600   it slides into the wordmark while N, L, T draw in
 *   2750  -> 3650   the overlay lifts straight up
 *   3000+           the page settles in (content, nav logo, nav items, hero lines)
 *
 * Differences from the reference, on purpose:
 *   - The wordmark is the Figma logo (never redrawn); the draw-on effect is
 *     done with mask strokes instead of stroking a simplified wordmark.
 *   - The chevron grid is drawn on a canvas instead of 91 animated SVG nodes.
 *     It looks the same and keeps the main thread free while the page loads.
 *   - On portrait screens the 13 x 7 grid becomes 7 x 13, same total duration.
 *
 * Plays once per session, any click, tap or key skips it, and it never runs
 * under prefers-reduced-motion (the inline script in layout.tsx decides that
 * before first paint by setting `data-intro` on <html>).
 */

/** Raise to play the whole intro faster (2.4 fits it into about 1.5s). */
const SPEED = 1;

const OUT = "cubic-bezier(.22,1,.36,1)";
const IO = "cubic-bezier(.65,0,.35,1)";
const EXPO = "cubic-bezier(.87,0,.13,1)";

const LIGHT_MS = 650;
const GATHER_AT = 1150;
const GATHER_MS = 620;
const LIFT_AT = 2750;
const LIFT_END = 3650;
const SITE_AT = 3000;
const END = SITE_AT + 1300;

/** Wordmark width: same cap height as the reference's 300px logo. */
const LOGO_MAX = 338;
/** Wordmark box is 922.067 wide and the chevron's centre sits at 386.533. */
const CHEVRON_OFFSET = (922.067 / 2 - 386.533) / 922.067;

type RGB = [number, number, number];

/** Reads a colour token (hex) so no colour is hardcoded here. */
function token(name: string): RGB {
  const hex = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
    .replace("#", "");
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** CSS cubic-bezier() timing function. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const error = sampleX(t) - x;
      const slope = slopeX(t);
      if (Math.abs(error) < 1e-5 || Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
    return sampleY(clamp01(t));
  };
}

const easeOut = bezier(0, 0, 0.58, 1);
const easeGather = bezier(0.6, 0, 0.4, 1);

export function IntroAnimation() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const overlay = overlayRef.current;
    const canvas = canvasRef.current;
    const box = boxRef.current;
    const ctx = canvas?.getContext("2d");
    if (!overlay || !canvas || !box || !ctx || !root.hasAttribute("data-intro")) {
      return;
    }

    root.setAttribute("data-intro", "playing");
    root.classList.add("intro-masks");
    try {
      sessionStorage.setItem("nalt-intro", "1");
    } catch {}

    const anims: Animation[] = [];
    const timers: number[] = [];
    let frame = 0;
    let done = false;

    const animate = (
      el: Element | null | undefined,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      if (!el) return;
      const anim = el.animate(keyframes, { fill: "both", easing: IO, ...options });
      anim.playbackRate = SPEED;
      anims.push(anim);
    };
    const draw = (el: Element | null | undefined, delay: number, duration: number) =>
      animate(el, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        delay,
        duration,
        easing: OUT,
      });
    const later = (fn: () => void, ms: number) =>
      timers.push(window.setTimeout(fn, ms / SPEED));

    /* ---------- 1 + 2. Runway grid, then gather (canvas) ---------- */
    const W = window.innerWidth;
    const H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);

    const line = token("--color-line");
    const signal = token("--color-signal");

    const portrait = H > W;
    const cols = portrait ? 7 : 13;
    const rows = portrait ? 13 : 7;
    const gx = W / cols;
    const gy = H / rows;
    const midCol = (cols - 1) / 2;
    const midRow = (rows - 1) / 2;
    // Reference: 95ms per row over 7 rows, 28ms per column over 6 columns.
    const rowStep = (95 * 6) / (rows - 1);
    const colStep = (28 * 6) / midCol;

    const cells: { x: number; y: number; light: number; gather: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push({
          x: gx * (c + 0.5),
          y: gy * (r + 0.5),
          // Light up row by row from the bottom, centre column first.
          light: (rows - 1 - r) * rowStep + Math.abs(c - midCol) * colStep,
          // Then collapse into the centre, nearest cells first.
          gather: GATHER_AT + Math.hypot(c - midCol, r - midRow) * 18,
        });
      }
    }
    const gridEnd = Math.max(...cells.map((cell) => cell.gather)) + GATHER_MS;
    const startedAt = performance.now();

    const paint = (now: number) => {
      const t = (now - startedAt) * SPEED;
      ctx.clearRect(0, 0, W, H);

      for (const cell of cells) {
        const g = easeGather(clamp01((t - cell.gather) / GATHER_MS));
        if (g >= 1) continue;
        const l = easeOut(clamp01((t - cell.light) / LIGHT_MS));
        const scale = 1 - 0.7 * g;
        const x = cell.x + (W / 2 - cell.x) * g;
        const y = cell.y + (H / 2 - cell.y) * g;

        ctx.globalAlpha = 1 - g;
        ctx.lineWidth = 2.2 * scale;
        ctx.strokeStyle =
          l < 0.3 ? mix(line, signal, l / 0.3) : mix(signal, line, (l - 0.3) / 0.7);
        ctx.beginPath();
        ctx.moveTo(x - 9 * scale, y + 7 * scale);
        ctx.lineTo(x, y - 8 * scale);
        ctx.lineTo(x + 9 * scale, y + 7 * scale);
        ctx.stroke();
      }

      frame = t < gridEnd ? requestAnimationFrame(paint) : 0;
    };
    frame = requestAnimationFrame(paint);

    /* ---------- 3. Wordmark ---------- */
    const logoWidth = Math.min(LOGO_MAX, W * 0.62);
    const shift = Math.round(CHEVRON_OFFSET * logoWidth);
    box.style.width = `${logoWidth}px`;
    const stroke = (k: string) => box.querySelector(`[data-logo-stroke="${k}"]`);
    const glyph = (k: string) => box.querySelector(`[data-logo-glyph="${k}"]`);

    // The chevron draws at the centre, then slides into the wordmark while
    // N, L and T draw in.
    animate(box, [{ transform: `translateX(${shift}px)` }, { transform: "none" }], {
      delay: 1950,
      duration: 600,
    });
    draw(stroke("A"), 1500, 500);
    for (const k of ["N", "L", "T"]) {
      const delay = 2000 + (k === "T" ? 100 : 0);
      animate(
        stroke(k),
        [
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0.5, offset: 0.35 },
          { strokeDashoffset: 0 },
        ],
        { delay, duration: 600, easing: OUT },
      );
      animate(
        glyph(k),
        [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }],
        { delay, duration: 600, easing: OUT },
      );
    }

    /* ---------- 4. The whole overlay lifts straight up ---------- */
    animate(overlay, [{ transform: "none" }, { transform: "translateY(-100%)" }], {
      delay: LIFT_AT,
      duration: LIFT_END - LIFT_AT,
      easing: EXPO,
    });

    /* ---------- 5. The page settles in ---------- */
    const site = document.querySelector<HTMLElement>("[data-intro-site]");
    if (site) site.style.transformOrigin = "50% 50vh";
    animate(
      site,
      [{ transform: "translateY(36px) scale(1.035)" }, { transform: "none" }],
      { delay: SITE_AT, duration: 1100, easing: OUT },
    );

    const navLogo = document.querySelector("[data-intro-logo]");
    ["A", "N", "L", "T"].forEach((k, i) =>
      draw(
        navLogo?.querySelector(`[data-logo-stroke="${k}"]`),
        SITE_AT + 300 + (k === "A" ? 0 : 140 + i * 60),
        560,
      ),
    );

    const visible = (el: Element) => (el as HTMLElement).offsetParent !== null;
    [...document.querySelectorAll("[data-intro-nav]")]
      .filter(visible)
      .forEach((el, i) =>
        animate(el, [{ opacity: 0 }, { opacity: 1 }], {
          delay: SITE_AT + 300 + i * 60,
          duration: 600,
          easing: OUT,
        }),
      );
    document.querySelectorAll("[data-intro-line]").forEach((el, i) =>
      animate(el, [{ transform: "translateY(110%)" }, { transform: "none" }], {
        delay: SITE_AT + 200 + i * 110,
        duration: 900,
        easing: OUT,
      }),
    );

    /* ---------- Finish, skip, clean up ---------- */
    const release = () => {
      // The overlay is gone: the page is usable again.
      overlay.style.display = "none";
      root.removeAttribute("data-intro");
    };

    const reset = () => {
      for (const anim of anims) anim.cancel();
      for (const id of timers) window.clearTimeout(id);
      anims.length = timers.length = 0;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      root.classList.remove("intro-masks");
      if (site) site.style.transformOrigin = "";
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };

    const finish = () => {
      if (done) return;
      done = true;
      reset();
      release();
    };

    function skip() {
      if (done || !overlay) return;
      done = true;
      // Freeze the overlay where it is and fade it out quickly.
      const { transform } = getComputedStyle(overlay);
      reset();
      overlay.style.transform = transform;
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 250,
        easing: "ease-out",
        fill: "forwards",
      });
      fade.onfinish = () => {
        release();
        fade.cancel();
        overlay.style.transform = "";
      };
    }

    later(release, LIFT_END);
    later(finish, END);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      // Unmounted mid-intro (React strict mode in dev): put things back so
      // the next mount can play it.
      if (done) return;
      reset();
      overlay.style.display = "";
      root.setAttribute("data-intro", "");
    };
  }, []);

  return (
    <div ref={overlayRef} className="intro-overlay" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={boxRef} className="intro-logo">
          <Logo variant="fluid" drawable hidden />
        </div>
      </div>
    </div>
  );
}
