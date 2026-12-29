// Takes the still pictures of the moth from the running site.
//
//   npm run build && npx next start -p 3100
//   node scripts/stills.mjs http://localhost:3100
//
// Run it again after changing the opening shot or its text. Uses the installed Chrome. Add
// part of a name, such as opening-low, to take only the pictures that match.

import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const [url = "http://localhost:3000", only = ""] = process.argv.slice(2);
const CANVAS_ONLY = "body > :not(.moth-canvas) { opacity: 0 }";
// The menu is taken out, not only hidden, because the moth is darker behind it.
const SHARE = ".moth-opening { display: none } header { display: none } #top a, #top p { visibility: hidden } #top { padding-bottom: 2.4rem !important } #top h1 { font-size: 3.7rem !important }";

/** The picture of the landed moth, in pixels: `middle` is where the word it stands on is. The same as in src/scene/MothStill.tsx. */
const LANDED = { width: 122, height: 78, middle: 54 };

/**
 * The pictures are larger than the screens they are for, so that they can be
 * cropped around the moth, which is at `at`: shares of the screen, the same as
 * in src/scene/MothStill.tsx. `view` is a typical screen. The text is put where
 * it is there, because the scene is darker behind it. There is a
 * whole screen below the opening, or the moth is already about to jump.
 */
const opening = (name, [width, height], view, at, scale) => {
  const [left, top] = [at[0] * (width - view[0]), at[1] * (height - view[1])];
  const place = `#top { width: ${view[0]}px; min-height: ${view[1]}px !important; margin: ${top}px 0 100vh ${left}px !important }`;
  const size = `#top h1 { font-size: clamp(2.5rem, calc(1.35rem + ${0.041 * view[0]}px), 5.5rem) !important }`;
  const style = `${CANVAS_ONLY} body > .fixed:not(.moth-canvas), body > header { display: none } ${place} ${size}`;
  return { out: `public/fallback/opening-${name}.webp`, width, height, scale, style };
};

const shots = [
  opening("wide", [2160, 900], [1440, 900], [0.57, 0.38], 4 / 3),
  opening("low", [1640, 683], [1366, 683], [0.67, 0.3], 4 / 3),
  // Two pixels wider than high, or the scene takes the film for upright screens.
  opening("square", [1182, 1180], [1180, 820], [0.57, 0.38], 4 / 3),
  opening("tablet", [820, 1025], [768, 1024], [0.46, 0.32], 4 / 3),
  opening("phone", [506, 844], [390, 844], [0.46, 0.32], 2),
  { out: "src/app/opengraph-image.jpg", width: 1200, height: 630, scale: 1, style: SHARE },
].filter(({ out }) => out.includes(only));

await mkdir("public/fallback", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
// One at a time: with several scenes at once, Chrome sometimes crashes or never draws.
for (const { out, width, height, scale, style } of shots) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.goto(url);
  await page.addStyleTag({ content: `${style} .moth-canvas { transition: none !important }` });
  await page.waitForFunction(() => document.querySelector(".moth-canvas")?.style.opacity === "1");
  await page.waitForTimeout(150);
  const image = sharp(await page.screenshot());
  await (out.endsWith(".jpg") ? image.jpeg({ quality: 88 }) : image.webp({ quality: 78 })).toFile(out);
  console.log(out);
  await page.close();
}

// The landed moth, from the feet up, for the still version of the last screen.
if ("public/fallback/moth-landed.webp".includes(only)) {
  const out = "public/fallback/moth-landed.webp";
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 });
  await page.goto(url);
  await page.addStyleTag({ content: `${CANVAS_ONLY} .moth-canvas { transition: none !important }` });
  await page.waitForFunction(() => document.querySelector(".moth-canvas")?.style.opacity === "1");
  await page.evaluate(() => scrollTo({ top: document.body.offsetHeight, behavior: "instant" }));
  await page.waitForTimeout(400);
  const foot = await page.evaluate(() => {
    const { left, top } = document.querySelector("[data-foothold]").getBoundingClientRect();
    return { x: Math.round(left), y: Math.floor(top) };
  });
  const { width, height, middle } = LANDED;
  const clip = { x: foot.x - middle, y: foot.y - height, width, height };
  await sharp(await page.screenshot({ clip })).webp({ lossless: true }).toFile(out);
  console.log(out);
}
await browser.close();
