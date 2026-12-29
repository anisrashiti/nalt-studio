import {
  AnimationMixer,
  Box3,
  BufferAttribute,
  BufferGeometry,
  Group,
  Matrix4,
  Mesh,
  NoColorSpace,
  Quaternion,
  SkinnedMesh,
  Triangle,
  Vector3,
  type MeshStandardMaterial,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { createInk } from "./ink";
import { createLegs } from "./legs";
import { pause } from "./pause";
import { createRandom } from "./random";

const FUR_STRANDS = 5200;

/** Strands grown before the browser gets a turn. */
const FUR_BATCH = 650;

/** The model's antennae are a little small to read as plumes in characters. */
const ANTENNA_SCALE = 1.45;

/** Added all around the legs, which are thinner than one character. In scene units. */
const LEG_PADDING = 0.004;

/** Above 1 the surface turns pale. The legs and antennae are dark on the real moth. */
const LIMB_SHADE = 1.6;

/** The head is the brightest part of the body, because it shows where the moth is going. */
const HEAD_SHADE = 1.35;

/** Half the wing span of the loaded moth, in scene units. */
const HALF_SPAN = 1;

/** Moment in the one second clip where the wings lie open and flat. */
const OPEN = 0;

type MothPose = { clock: number; fold: number; lift: number; twitch: number; perch: Object3D; grip: number; tiptoe: boolean };
type WingRoot = { bone: Object3D; animated: Quaternion; side: 1 | -1; hind: boolean };

/** Grows short strands on the thorax, head and abdomen, skinned like the body. */
async function createFur(body: SkinnedMesh) {
  const { position, normal, skinIndex, skinWeight } = body.geometry.attributes;
  const index = body.geometry.index!;
  const furry = body.skeleton.bones.map((bone) => /^(Thorax|Head|Abdomen_[1-4])/.test(bone.name));
  // The optimised mesh has its own scale. In the source it is 0.25 wide.
  body.geometry.computeBoundingBox();
  const unit = body.geometry.boundingBox!.getSize(new Vector3()).x / 0.25;
  const length = body.skeleton.bones.map(
    (bone) => unit * (/^Thorax/.test(bone.name) ? 0.046 : /^Head/.test(bone.name) ? 0.026 : 0.024),
  );

  const corner = [new Vector3(), new Vector3(), new Vector3()];
  const triangles: { at: number; area: number }[] = [];
  let total = 0;
  for (let i = 0; i < index.count; i += 3) {
    const joint = skinIndex.getX(index.getX(i));
    if (!furry[joint] || skinWeight.getX(index.getX(i)) < 0.45) continue;
    corner.forEach((c, k) => c.fromBufferAttribute(position, index.getX(i + k)));
    const area = new Triangle(...(corner as [Vector3, Vector3, Vector3])).getArea();
    total += area;
    triangles.push({ at: i, area: total });
  }

  const random = createRandom(7);
  const count = FUR_STRANDS * 3;
  const out = {
    position: new Float32Array(count * 3),
    normal: new Float32Array(count * 3),
    uv: new Float32Array(count * 2),
    shade: new Float32Array(count),
    skinIndex: new Uint16Array(count * 4),
    skinWeight: new Float32Array(count * 4),
  };
  const [p, n, side, tip, back] = Array.from({ length: 5 }, () => new Vector3());
  for (let s = 0; s < FUR_STRANDS; s++) {
    if (s % FUR_BATCH === 0) await pause();
    const pick = random() * total;
    let low = 0;
    let high = triangles.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (triangles[middle].area < pick) low = middle + 1;
      else high = middle;
    }
    const vertices = [0, 1, 2].map((k) => index.getX(triangles[low].at + k));
    let [a, b] = [random(), random()];
    if (a + b > 1) [a, b] = [1 - a, 1 - b];
    const weights = [1 - a - b, a, b];
    p.set(0, 0, 0);
    n.set(0, 0, 0);
    vertices.forEach((v, k) => {
      p.addScaledVector(corner[k].fromBufferAttribute(position, v), weights[k]);
      n.addScaledVector(corner[k].fromBufferAttribute(normal, v), weights[k]);
    });
    n.normalize();
    const joint = skinIndex.getX(vertices[0]);
    const long = length[joint] * (0.55 + 0.9 * random());
    back.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.9);
    tip.copy(n).add(back).normalize().multiplyScalar(long).add(p);
    side.set(random() - 0.5, random() - 0.5, random() - 0.5).cross(n).normalize().multiplyScalar(0.0034 * unit);
    const shade = (0.35 + 0.65 * random()) * (body.skeleton.bones[joint].name.startsWith("Head") ? HEAD_SHADE : 1);
    [p.clone().add(side), p.clone().sub(side), tip].forEach((v, k) => {
      const at = s * 3 + k;
      v.toArray(out.position, at * 3);
      n.toArray(out.normal, at * 3);
      out.shade[at] = shade * (k === 2 ? 1.25 : 0.55);
      for (let c = 0; c < 4; c++) {
        out.skinIndex[at * 4 + c] = skinIndex.getComponent(vertices[0], c);
        out.skinWeight[at * 4 + c] = skinWeight.getComponent(vertices[0], c);
      }
    });
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(out.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(out.normal, 3));
  geometry.setAttribute("uv", new BufferAttribute(out.uv, 2));
  geometry.setAttribute("shade", new BufferAttribute(out.shade, 1));
  geometry.setAttribute("skinIndex", new BufferAttribute(out.skinIndex, 4));
  geometry.setAttribute("skinWeight", new BufferAttribute(out.skinWeight, 4));
  const fur = new SkinnedMesh(geometry, createInk({ tone: 1.35, rim: 1.1, shaded: true }));
  fur.bind(body.skeleton, body.bindMatrix);
  return fur;
}

/** Makes the thin parts of the body thick and bright enough to show in characters. */
function strengthenLimbs(body: SkinnedMesh) {
  const { position, normal, skinIndex, skinWeight } = body.geometry.attributes;
  // The optimised mesh has its own scale.
  body.geometry.computeBoundingBox();
  body.computeBoundingBox();
  const inScene = body.boundingBox!.clone().applyMatrix4(body.matrixWorld);
  const unit = body.geometry.boundingBox!.getSize(new Vector3()).x / inScene.getSize(new Vector3()).x;
  const isLeg = body.skeleton.bones.map(({ name }) => /Femur|Tibia|Tarsus/.test(name));
  const isLimb = body.skeleton.bones.map(({ name }, i) => isLeg[i] || name.startsWith("Antenna"));
  const at = new Vector3();
  const out = new Vector3();
  const padded = new Float32Array(position.count * 3);
  const shade = new Float32Array(position.count);
  for (let i = 0; i < position.count; i++) {
    let strongest = 0;
    for (let c = 1; c < 4; c++) if (skinWeight.getComponent(i, c) > skinWeight.getComponent(i, strongest)) strongest = c;
    const joint = skinIndex.getComponent(i, strongest);
    at.fromBufferAttribute(position, i);
    if (isLeg[joint]) at.addScaledVector(out.fromBufferAttribute(normal, i), LEG_PADDING * unit);
    at.toArray(padded, i * 3);
    shade[i] = isLimb[joint] ? LIMB_SHADE : body.skeleton.bones[joint].name.startsWith("Head") ? HEAD_SHADE : 1;
  }
  body.geometry.setAttribute("position", new BufferAttribute(padded, 3));
  body.geometry.setAttribute("shade", new BufferAttribute(shade, 1));
  return unit;
}

export async function loadMoth(file: ArrayBuffer) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(file, "");
  const model = gltf.scene;
  const mixer = new AnimationMixer(model);
  mixer.clipAction(gltf.animations[0]).play();
  mixer.setTime(OPEN);
  model.updateMatrixWorld(true);

  const skins: SkinnedMesh[] = [];
  model.traverse((node) => {
    if (node instanceof SkinnedMesh) skins.push(node);
  });
  const source = skins[0].material as MeshStandardMaterial;
  const map = source.map!;
  map.colorSpace = NoColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  // A bright body on dimmer wings shows at a glance which way the moth points.
  const wingInk = createInk({ map, rim: 0.55, gain: 0.72, fill: 0.4 });
  const bodyInk = createInk({ map, rim: 0.9, gain: 1.25, shaded: true });
  // The body, legs and antennae are one mesh, and by far the most detailed.
  const body = skins.reduce((a, b) => (b.geometry.index!.count > a.geometry.index!.count ? b : a));
  for (const mesh of skins) {
    mesh.material = mesh === body ? bodyInk : wingInk;
    mesh.frustumCulled = false;
  }
  source.dispose();
  const fur = await createFur(body);
  await pause();
  fur.frustumCulled = false;
  body.parent!.add(fur);

  // Turn the model so the head points to +Z, the back to +Y, and centre the
  // thorax, so shots can be written in plain directions.
  const bone = (pattern: RegExp) => {
    const found = body.skeleton.bones.find((b) => pattern.test(b.name));
    if (!found) throw new Error(`Moth bone missing: ${pattern}`);
    return found.getWorldPosition(new Vector3());
  };
  const thorax = bone(/^Thorax/);
  const forward = bone(/^Head/).sub(bone(/^Abdomen_4/)).normalize();
  const across = bone(/^Wing_F_1_R/).sub(thorax);
  across.addScaledVector(forward, -across.dot(forward)).normalize();
  const up = new Vector3().crossVectors(forward, across);
  // The wing roots sit above the thorax joint, which settles which way is up.
  if (up.dot(bone(/^Wing_F_1_R/).sub(bone(/^M_Femur_R/))) < 0) up.negate();
  across.crossVectors(up, forward);
  const align = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, up, forward)).invert();
  const rig = new Group().add(model);
  model.position.sub(thorax);
  rig.quaternion.copy(align);
  const root = new Group().add(rig);
  root.updateMatrixWorld(true);
  const bounds = new Box3();
  for (const mesh of skins) {
    mesh.computeBoundingBox();
    bounds.union(mesh.boundingBox!.clone().applyMatrix4(mesh.matrixWorld));
  }
  rig.scale.setScalar(HALF_SPAN / Math.max(bounds.max.x, -bounds.min.x));
  root.updateMatrixWorld(true);
  const unit = strengthenLimbs(body);

  const inks = [wingInk, bodyInk, fur.material as typeof bodyInk];
  const legs = createLegs(root, model);
  const wings: WingRoot[] = [];
  const antennae: { bone: Object3D; animated: Quaternion; phase: number }[] = [];
  model.traverse((node) => {
    if (/^Wing_H?F_1_R/.test(node.name)) {
      wings.push({
        bone: node,
        animated: node.quaternion.clone(),
        side: node.getWorldPosition(new Vector3()).x > 0 ? 1 : -1,
        hind: node.name.startsWith("Wing_HF"),
      });
    }
    if (/^Antenna_1_/.test(node.name)) {
      antennae.push({ bone: node, animated: node.quaternion.clone(), phase: node.name.includes("_R") ? 0 : 1.3 });
    }
  });

  const turned = [...wings, ...antennae, ...legs.joints.map(({ node, animated }) => ({ bone: node, animated }))];
  const toParent = new Matrix4();
  const axis = new Vector3();
  const turn = new Quaternion();
  /** Rotates a bone around an axis given in the moth's own directions. */
  const rotate = (node: Object3D, x: number, y: number, z: number, angle: number) => {
    toParent.copy(root.matrixWorld).invert().multiply(node.parent!.matrixWorld);
    // The left wings hang from a mirrored parent, where turns run backwards.
    const direction = Math.sign(toParent.determinant());
    axis.set(x, y, z).transformDirection(toParent.invert()).multiplyScalar(direction);
    node.quaternion.premultiply(turn.setFromAxisAngle(axis.normalize(), angle));
  };

  return {
    root,

    /** Makes the parts nearer than `depth` brighter and the others dimmer, as far as `strength` says. */
    shade(depth: number, strength: number) {
      for (const { uniforms } of inks) {
        uniforms.middle.value = depth;
        uniforms.relief.value = strength;
      }
    },

    /** Makes the legs and antennae thicker, in scene units, for when the whole moth is only a few characters wide. */
    swell(by: number) {
      bodyInk.uniforms.swell.value = by * unit;
    },

    /**
     * `clock` is the moment in the wing beat clip, 0 to 1. `grip` is how firmly
     * the feet hold `perch`, 0 to 1.
     */
    pose({ clock, fold, lift, twitch, perch, grip, tiptoe }: MothPose) {
      // Undo last frame's turns first: the mixer skips values that did not change.
      for (const { bone: node, animated } of turned) node.quaternion.copy(animated);
      mixer.setTime(clock);
      for (const part of turned) part.animated.copy(part.bone.quaternion);
      root.updateMatrixWorld(true);
      legs.reach(perch, grip, tiptoe);
      for (const { bone: node, side, hind } of wings) {
        rotate(node, 0, 0, 1, side * lift);
        rotate(node, 0, 1, 0, side * fold * (hind ? FOLD.hind : FOLD.fore));
      }
      for (const { bone: node, phase } of antennae) {
        node.scale.setScalar(ANTENNA_SCALE);
        rotate(node, 0, 1, 0, Math.sin(twitch + phase) * 0.07);
      }
    },

    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      map.dispose();
      root.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();
          node.material.dispose();
        }
        if (node instanceof SkinnedMesh) node.skeleton.dispose();
      });
    },
  };
}

/** How far the wings sweep back when folded, in radians. */
const FOLD = { fore: 1.16, hind: 0.72 };

export type Moth = Awaited<ReturnType<typeof loadMoth>>;
