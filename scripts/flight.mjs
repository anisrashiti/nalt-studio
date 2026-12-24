// Contact sheets of the moth's flight, with its measured width in every frame.
//
//   npx next dev -p 3101
//   node scripts/flight.mjs http://localhost:3101 docs/build/flight
//
// Options after the folder: frame count (16), "desktop", "phone" or "both", and
// a part of the page in screens, such as 0-1.2 for the launch. The width comes from the real model, so it needs the dev server.
// On a production build the sheets are the same but without widths.

import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const [url = "http://localhost:3101", out = ".shots", count = "16", only = "both", part] = process.argv.slice(2);
const FRAMES = Number(count);
const WORKERS = 4;
const GAP = 8;
const LABEL = 26;

const screens = [
  { name: "desktop", width: 1440, height: 900, thumb: 480, columns: 4 },
  { name: "phone", width: 375, height: 812, thumb: 230, columns: 8 },
].filter(({ name }) => only === "both" || only === name);

/** Width of the moth over one second, as shares of the screen, and how much is cut off. */
const measure = () => {
  const film = globalThis.__flight;
  if (!film) return null;
  const { root, camera, state } = film;
  if (state.shot.visible === 0) return { hidden: true };
  const meshes = [];
  root.traverse((node) => node.isSkinnedMesh && meshes.push(node));
  const point = camera.position.clone();
  const once = () => {
    const box = { left: Infinity, right: -Infinity, top: -Infinity, bottom: Infinity };
    for (const mesh of meshes) {
      const { position } = mesh.geometry.attributes;
      for (let i = 0; i < position.count; i += 5) {
        point.fromBufferAttribute(position, i);
        mesh.applyBoneTransform(i, point);
        point.applyMatrix4(mesh.matrixWorld).project(camera);
        box.left = Math.min(box.left, point.x / 2 + 0.5);
        box.right = Math.max(box.right, point.x / 2 + 0.5);
        box.bottom = Math.min(box.bottom, point.y / 2 + 0.5);
        box.top = Math.max(box.top, point.y / 2 + 0.5);
      }
    }
    return box;
  };
  return new Promise((resolve) => {
    const boxes = [];
    const step = () => {
      boxes.push(once());
      if (boxes.length < 12) return setTimeout(step, 80);
      const widths = boxes.map(({ left, right }) => right - left);
      const open = boxes[widths.indexOf(Math.max(...widths))];
      const cut = Math.max(-open.left, open.right - 1, -open.bottom, open.top - 1, 0);
      resolve({ min: Math.min(...widths), max: Math.max(...widths), x: (open.left + open.right) / 2, y: 1 - (open.top + open.bottom) / 2, cut });
    };
    step();
  });
};

const percent = (value) => `${Math.round(value * 100)}%`;
const describe = (size) => {
  if (!size) return "";
  if (size.hidden) return "no moth";
  if (size.y < -0.05 || size.y > 1.05) return "off screen";
  return `${percent(size.min)} to ${percent(size.max)}${size.cut > 0.005 ? ", cut off" : ""}`;
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });

for (const { name, width, height, thumb, columns } of screens) {
  const frames = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector(".moth-canvas")?.style.opacity === "1");
      // The dev server's own button would cover a corner of the page.
      await page.addStyleTag({ content: "nextjs-portal { display: none }" });
      await page.waitForTimeout(1500);
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const [from, to] = part ? part.split("-").map((screens) => screens * height) : [0, end];
      while (next < FRAMES) {
        const i = next++;
        const y = Math.round(from + ((to - from) * i) / (FRAMES - 1));
        await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(1300);
        frames[i] = { y, image: await page.screenshot(), size: await (page.workers()[0] ?? page).evaluate(measure) };
      }
      await page.close();
    }),
  );

  const tall = Math.round((thumb * height) / width);
  const parts = await Promise.all(
    frames.map(async ({ y, image, size }, i) => {
      const left = GAP + (i % columns) * (thumb + GAP);
      const top = GAP + Math.floor(i / columns) * (tall + LABEL + GAP);
      const text = `<svg width="${thumb}" height="${LABEL}"><text x="2" y="17" font-size="13" fill="#fff" font-family="Arial">${i + 1}. ${y}px  ${describe(size)}</text></svg>`;
      return [
        { input: Buffer.from(text), left, top },
        { input: await sharp(image).resize(thumb, tall).toBuffer(), left, top: top + LABEL },
      ];
    }),
  );
  const file = `${out}/sheet-${name}.webp`;
  await sharp({
    create: {
      width: columns * (thumb + GAP) + GAP,
      height: Math.ceil(FRAMES / columns) * (tall + LABEL + GAP) + GAP,
      channels: 3,
      background: "#444",
    },
  })
    .composite(parts.flat())
    .webp({ quality: 88 })
    .toFile(file);
  console.log(file);
  frames.forEach(({ y, size }, i) => console.log(`${i + 1}\t${y}\t${describe(size)}`, size?.max ? `x ${percent(size.x)} y ${percent(size.y)}` : ""));
}
await browser.close();
