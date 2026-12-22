// Turns the Sketchfab download into the small model the site ships.
//
//   node scripts/build-moth.mjs
//
// Source: assets-source/moth/animated_peacock_moth.glb (not in git, see
// public/models/CREDITS.md for where to download it).
//
// The scene draws in one ink colour, so the three 4096 textures become one
// greyscale image with the wing veins baked in from the normal map. Only the
// eye spots keep a red tint, which the shader reads as "draw this orange".

import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, resample, simplifyPrimitive, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { stat } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "assets-source/moth/animated_peacock_moth.glb";
const OUTPUT = "public/models/moth.glb";
const TEXTURE_SIZE = 1024;

/** Share of triangles kept. The antennae and legs live in the body mesh. */
const KEEP = { body: 0.55, wings: 0.3 };

/** Eye spots in texture space: centre x, centre y (down) and radius, 0 to 1. */
const EYES = [[0.62, 0.636, 0.02], [0.809, 0.638, 0.02], [0.0755, 0.598, 0.024], [0.0755, 0.841, 0.024]];

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "meshopt.decoder": MeshoptDecoder,
  "meshopt.encoder": MeshoptEncoder,
});
const doc = await io.read(SOURCE);
const root = doc.getRoot();

const pixels = (texture) =>
  sharp(texture.getImage()).resize(TEXTURE_SIZE).removeAlpha().raw().toBuffer();
const source = root.listMaterials()[0];
const [colour, normal] = await Promise.all([
  pixels(source.getBaseColorTexture()),
  pixels(source.getNormalTexture()),
]);

const baked = Buffer.alloc(colour.length);
for (let i = 0; i < colour.length; i += 3) {
  const p = i / 3;
  const u = (p % TEXTURE_SIZE) / TEXTURE_SIZE;
  const v = Math.floor(p / TEXTURE_SIZE) / TEXTURE_SIZE;
  const [r, g, b] = [colour[i], colour[i + 1], colour[i + 2]];
  const relief = 1 + ((normal[i] - 128) * 0.7 + (normal[i + 1] - 128) * 0.7) / 128 * 0.55;
  const luma = Math.min(255, Math.max(0, (0.3 * r + 0.59 * g + 0.11 * b) * relief));
  // The red ring of an eye spot is thinner than one character, so it is drawn
  // a little wider than on the real wing. The dark pupil stays as it is.
  const ring = Math.min(...EYES.map(([x, y, radius]) => Math.abs(Math.hypot(u - x, v - y) / radius - 0.85)));
  const red = Math.min(1, Math.max(0, (0.36 - ring) / 0.12));
  baked[i] = luma + (255 - luma) * red;
  baked[i + 1] = baked[i + 2] = luma * (1 - red);
}
const image = await sharp(baked, { raw: { width: TEXTURE_SIZE, height: TEXTURE_SIZE, channels: 3 } })
  .webp({ quality: 72, smartSubsample: true })
  .toBuffer();

const ink = doc.createTexture("ink").setImage(image).setMimeType("image/webp");
const material = doc.createMaterial("moth").setBaseColorTexture(ink).setDoubleSided(true).setMetallicFactor(0);
doc.createExtension(ALL_EXTENSIONS.find((e) => e.EXTENSION_NAME === "EXT_texture_webp")).setRequired(true);

for (const primitive of root.listMeshes().flatMap((mesh) => mesh.listPrimitives())) {
  primitive.setMaterial(material);
  primitive.setAttribute("TANGENT", null);
}

// The rig never scales its bones, so those tracks are noise.
for (const animation of root.listAnimations()) {
  for (const channel of animation.listChannels()) {
    if (channel.getTargetPath() === "scale") channel.dispose();
  }
}

await doc.transform(dedup(), weld());
root.listMeshes().forEach((mesh, index) => {
  for (const primitive of mesh.listPrimitives()) {
    simplifyPrimitive(primitive, {
      simplifier: MeshoptSimplifier,
      ratio: index === 0 ? KEEP.body : KEEP.wings,
      error: 0.004,
    });
  }
});
await doc.transform(resample(), prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));
await io.write(OUTPUT, doc);

const triangles = root.listMeshes().flatMap((m) => m.listPrimitives()).map((p) => p.getIndices().getCount() / 3);
console.log(OUTPUT, `${((await stat(OUTPUT)).size / 1024).toFixed(0)} KB`, "triangles", triangles, `texture ${(image.length / 1024).toFixed(0)} KB`);
