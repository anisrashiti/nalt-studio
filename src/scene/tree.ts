import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createPlantInk, type Air, type PlantLook } from "./plantInk";

type Point = [x: number, y: number, z: number];

export type Bough = {
  points: Point[];
  radius: number;
  /** Leaves that grow on the bough itself. */
  leaves?: number;
  /** Small branches that fork off it, each ending in a cluster of leaves. */
  twigs?: number;
  leafSize?: number;
};

/** Everything at one distance from the view. */
export type Layer = { look: PlantLook; boughs: Bough[] };

/** Grooves are this far apart around a branch, in scene units. */
const GROOVE = 0.1;

const FORWARD = new Vector3(0, 0, 1);

/** A branch with uneven bark, thinner towards its end. */
function createWood(points: Vector3[], radius: number, random: () => number) {
  const curve = new CatmullRomCurve3(points);
  const length = curve.getLength();
  const geometry = new TubeGeometry(curve, Math.min(80, Math.ceil(length * 9)), radius, radius > 0.06 ? 11 : 5, false);
  const { position, normal, uv } = geometry.attributes;
  const p = new Vector3();
  const n = new Vector3();
  const knots = Array.from({ length: 7 }, () => random());
  const grooves = Math.max(3, Math.round((2 * Math.PI * radius) / GROOVE));
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    const along = uv.getX(i);
    const around = uv.getY(i) * Math.PI * 2;
    const knot = knots.reduce((sum, k) => sum + Math.exp(-(((along - k) * 34) ** 2)), 0);
    const bark = 0.16 * Math.sin(around * 3 + along * 60) + 0.1 * Math.sin(along * 170 + around);
    p.addScaledVector(n, radius * (bark - 0.45 * along + knot * 0.45));
    position.setXYZ(i, p.x, p.y, p.z);
    uv.setXY(i, along * length, uv.getY(i) * grooves);
  }
  geometry.computeVertexNormals();
  return { curve, geometry };
}

/** A pointed leaf, folded along its middle and curling at the tip. */
function createLeaf() {
  const steps = 10;
  const sides = [-1, -0.5, 0, 0.5, 1];
  const vertices: number[] = [];
  const uvs: number[] = [];
  const triangles: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const width = 0.27 * Math.sin(Math.PI * t ** 0.8) * (1 - 0.25 * t);
    const curl = -0.22 * t * t;
    sides.forEach((side, k) => {
      vertices.push(side * width, curl + Math.abs(side) ** 0.7 * width * 0.45 + 0.012 * Math.sin(t * 19 + side * 3), t);
      uvs.push(side, t);
      if (i === steps || k === sides.length - 1) return;
      const a = i * sides.length + k;
      triangles.push(a, a + 1, a + sides.length, a + 1, a + sides.length + 1, a + sides.length);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

/** Grows one layer: all its wood in one mesh and all its leaves in another. */
export function growLayer({ look, boughs }: Layer, air: Air, random: () => number) {
  const wood: BufferGeometry[] = [];
  const leaves: Matrix4[] = [];

  const addLeaf = (curve: CatmullRomCurve3, t: number, size: number) => {
    const along = curve.getTangentAt(t);
    const out = new Vector3(random() - 0.5, random() - 0.5, (random() - 0.5) * 0.7).normalize();
    const turn = new Quaternion()
      .setFromUnitVectors(FORWARD, along.multiplyScalar(0.7).add(out).normalize())
      .multiply(new Quaternion().setFromAxisAngle(FORWARD, random() * Math.PI * 2));
    leaves.push(new Matrix4().compose(curve.getPointAt(t), turn, new Vector3().setScalar(size * (0.6 + 0.6 * random()))));
  };

  for (const { points, radius, leaves: own = 0, twigs = 0, leafSize = 0 } of boughs) {
    const { curve, geometry } = createWood(points.map((point) => new Vector3(...point)), radius, random);
    wood.push(geometry);
    for (let i = 0; i < own; i++) addLeaf(curve, Math.min(1, 0.12 + (0.88 * (i + 0.7 * random())) / own), leafSize);
    for (let i = 0; i < twigs; i++) {
      const t = 0.1 + (0.88 * (i + random())) / twigs;
      const from = curve.getPointAt(t);
      const way = curve.getTangentAt(t).add(new Vector3(random() - 0.5, (random() - 0.4) * 2, random() - 0.5).multiplyScalar(1.5)).normalize();
      const long = leafSize * (1.2 + 1.6 * random());
      const middle = from.clone().addScaledVector(way, long * 0.5);
      const end = from.clone().addScaledVector(way, long);
      middle.y += 0.12 * long;
      end.y -= 0.18 * long;
      const twig = createWood([from, middle, end], Math.max(0.02, radius * 0.26), random);
      wood.push(twig.geometry);
      const cluster = 4 + Math.floor(random() * 4);
      for (let k = 0; k < cluster; k++) addLeaf(twig.curve, 0.45 + (0.55 * (k + random())) / cluster, leafSize);
    }
  }

  const root = new Group();
  const bark = new Mesh(mergeGeometries(wood), createPlantInk("bark", look, air));
  wood.forEach((geometry) => geometry.dispose());
  const foliage = new InstancedMesh(createLeaf(), createPlantInk("leaf", look, air), leaves.length);
  leaves.forEach((matrix, i) => foliage.setMatrixAt(i, matrix));
  for (const mesh of [bark, foliage]) {
    mesh.frustumCulled = false;
    root.add(mesh);
  }
  return {
    root,
    dispose() {
      for (const mesh of [bark, foliage]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      foliage.dispose();
    },
  };
}
