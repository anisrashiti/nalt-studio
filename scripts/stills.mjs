// Takes the still pictures of the moth from the running site.
//
//   npm run build && npx next start -p 3100
//   node scripts/stills.mjs http://localhost:3100
//
// Run it again after changing the opening shot. Uses the installed Chrome. Add
// part of a name, such as moth-low, to take only the pictures that match.

import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const [url = "http://localhost:3000", only = ""] = process.argv.slice(2);
const CANVAS_ONLY = "body > :not(.moth-canvas) { opacity: 0 }";
// The menu is taken out, not only hidden, because the moth is darker behind it.
const SHARE = "header { display: none } #top a, #top p { visibility: hidden } #top { padding-bottom: 2.4rem !important } #top h1 { font-size: 3.7rem !important }";

/** The picture of the landed moth, in pixels: `middle` is where the word it stands on is. The same as in src/scene/MothStill.tsx. */
const LANDED = { width: 122, height: 78, middle: 54 };

const shots = [
  { out: "public/fallback/moth-wide.webp", width: 1440, height: 900, scale: 4 / 3, style: CANVAS_ONLY },
  { out: "public/fallback/moth-low.webp", width: 1366, height: 650, scale: 4 / 3, style: CANVAS_ONLY },
  { out: "public/fallback/moth-tall.webp", width: 430, height: 932, scale: 2, style: CANVAS_ONLY },
  { out: "src/app/opengraph-image.jpg", width: 1200, height: 630, scale: 1, style: SHARE },
].filter(({ out }) => out.includes(only));

await mkdir("public/fallback", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(
  shots.map(async ({ out, width, height, scale, style }) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.goto(url);
    await page.addStyleTag({ content: `${style} .moth-canvas { transition: none !important }` });
    await page.waitForFunction(() => document.querySelector(".moth-canvas")?.style.opacity === "1");
    await page.waitForTimeout(150);
    const image = sharp(await page.screenshot());
    await (out.endsWith(".jpg") ? image.jpeg({ quality: 88 }) : image.webp({ quality: 78 })).toFile(out);
    console.log(out);
  }),
);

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
