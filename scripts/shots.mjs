// Screenshot helper for comparing the build with the Figma frames.
//
//   node scripts/shots.mjs                      full page at 1440 and 390
//   node scripts/shots.mjs --widths 360,768     other widths
//   node scripts/shots.mjs --selector "#services" --name services
//   node scripts/shots.mjs --reduced            emulate prefers-reduced-motion
//   node scripts/shots.mjs --intro              keep the intro animation
//   node scripts/shots.mjs --click "text=Menu"  click something first
//   node scripts/shots.mjs --hover "#services li:nth-child(1)"
//   node scripts/shots.mjs --viewport           viewport only, not full page
//   node scripts/shots.mjs --frames 500,1500,2500   intro frames at these times (ms)
//
// Uses the installed Chrome, so no browser download is needed.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const url = opt("url", "http://localhost:3000");
const widths = opt("widths", "1440,390").split(",").map(Number);
const selector = opt("selector", null);
const name = opt("name", selector ? selector.replace(/[^a-z0-9]+/gi, "") : "page");
const outDir = opt("out", ".shots");
const clickTarget = opt("click", null);
const hoverTarget = opt("hover", null);
const wait = Number(opt("wait", "600"));
const frames = opt("frames", null)?.split(",").map(Number);

const heights = { 360: 780, 390: 844, 768: 1024, 1024: 768, 1440: 900 };

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });

for (const width of widths) {
  const mobile = width < 768;
  const context = await browser.newContext({
    viewport: { width, height: heights[width] ?? 900 },
    deviceScaleFactor: 1,
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: flag("reduced") ? "reduce" : "no-preference",
  });
  if (!flag("intro") && !frames) {
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem("nalt-intro", "1");
      } catch {}
    });
  }

  const page = await context.newPage();

  // Intro frames: screenshots at fixed times after the intro starts playing.
  if (frames) {
    await page.goto(url, { waitUntil: "commit" });
    await page.waitForFunction(
      () => document.documentElement.getAttribute("data-intro") === "playing",
    );
    const start = Date.now();
    for (const t of frames) {
      await page.waitForTimeout(Math.max(0, t - (Date.now() - start)));
      const file = path.join(outDir, `${name}-${width}-${t}.png`);
      await page.screenshot({ path: file });
      console.log(file);
    }
    await context.close();
    continue;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  // Scroll through the page once so scroll-triggered reveals have played.
  if (!flag("viewport")) {
    await page.evaluate(async () => {
      const step = window.innerHeight / 2;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
  }

  if (clickTarget) await page.click(clickTarget);
  if (hoverTarget) await page.hover(hoverTarget);
  await page.waitForTimeout(wait);

  const file = path.join(outDir, `${name}-${width}.png`);
  if (selector) {
    await page.locator(selector).first().screenshot({ path: file });
  } else {
    if (!flag("viewport")) {
      // Grow the viewport to the page height instead of using fullPage:
      // fullPage re-applies the viewport mid-capture, which restarts CSS
      // transitions and photographs them half way.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(1000);
    }
    await page.screenshot({ path: file });
  }
  console.log(file);
  await context.close();
}

await browser.close();
