// Measures how far the moth's nose is off its real way through the scene, and
// whether it grows when it comes closer. Reads the 3D scene itself, not the
// numbers it was made from.
//
//   npx next dev -p 3101
//   node scripts/heading.mjs http://localhost:3101 1.1-3.1
//
// The second value is the part of the page, in screens. It needs the dev server.

import { chromium } from "playwright";

const [url = "http://localhost:3101", part = "0.9-3.1"] = process.argv.slice(2);
const [from, to] = part.split("-").map(Number);
const HEIGHT = 900;
const STEP = 18;
const LIMIT = 20;

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1440, height: HEIGHT } });
await page.goto(url);
await page.waitForFunction(() => document.querySelector(".moth-canvas")?.style.opacity === "1");
const scene = page.workers()[0] ?? page;
// Stops the clock, so that hovering and wing beats do not count as travel.
await scene.evaluate(() => {
  const next = globalThis.requestAnimationFrame.bind(globalThis);
  const now = performance.now();
  globalThis.requestAnimationFrame = (draw) => next(() => draw(now));
});

const places = [];
for (let y = Math.round(from * HEIGHT); y <= to * HEIGHT; y += STEP) {
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(90);
  const place = await scene.evaluate(() => {
    const { root, camera, state } = globalThis.__flight;
    const nose = root.position.clone().set(0, 0, 1).applyQuaternion(root.quaternion);
    const eye = root.position.clone().applyMatrix4(camera.matrixWorldInverse);
    return { at: root.position.toArray(), nose: nose.toArray(), away: -eye.z, visible: state.shot.visible };
  });
  if (place.visible > 0) places.push({ y, ...place });
}
await browser.close();

const minus = (a, b) => a.map((value, i) => value - b[i]);
const size = (a) => Math.hypot(...a);
let worst = 0;
for (let i = 1; i < places.length - 1; i++) {
  const [before, now, after] = places.slice(i - 1, i + 2);
  const way = minus(after.at, before.at);
  const cosine = way.reduce((sum, value, k) => sum + value * now.nose[k], 0) / size(way);
  const off = (Math.acos(Math.min(1, cosine)) * 180) / Math.PI;
  const growing = after.away < before.away;
  worst = Math.max(worst, off);
  const speed = size(way) / ((2 * STEP) / HEIGHT);
  console.log(
    `${now.y}px  nose ${off.toFixed(0)} degrees off  distance ${now.away.toFixed(1)} ${growing ? "closer" : "away"}  speed ${speed.toFixed(1)}${off > LIMIT ? "  TOO FAR" : ""}`,
  );
}
console.log(`Most: ${worst.toFixed(1)} degrees. Limit ${LIMIT}.`);
process.exitCode = worst > LIMIT ? 1 : 0;
