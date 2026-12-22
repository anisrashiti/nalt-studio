import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Points,
  Quaternion,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { createInk } from "./ink";
import { createRandom } from "./moth";

type Branch = { points: [number, number, number][]; radius: number; leaves: number; leafSize: number };

/** One branch under the moth, the rest further back so the camera has depth. */
const BRANCHES: Branch[] = [
  { points: [[-4.4, -2.7, -0.9], [-2.2, -1.5, -0.45], [-0.5, -0.45, -0.24], [0.7, 0.35, -0.3], [2.3, 1.0, -0.8], [4.2, 1.9, -1.6]], radius: 0.085, leaves: 0, leafSize: 0 },
  { points: [[-1.5, -1.05, -0.4], [-1.75, -0.45, -0.75], [-2.4, 0.15, -1.0], [-3.1, 0.45, -1.1]], radius: 0.03, leaves: 9, leafSize: 0.5 },
  { points: [[1.5, 0.72, -0.5], [2.0, 0.35, -0.55], [2.35, -0.3, -0.7], [2.5, -1.1, -0.8]], radius: 0.028, leaves: 10, leafSize: 0.52 },
  { points: [[-2.6, -1.75, -0.5], [-1.7, -2.0, -0.2], [-0.6, -1.95, 0.1], [0.5, -2.15, 0.3]], radius: 0.03, leaves: 10, leafSize: 0.5 },
  { points: [[-6, 2.6, -4.2], [-2.5, 2.1, -3.8], [0.5, 2.5, -4.0], [4.5, 1.7, -4.4]], radius: 0.09, leaves: 22, leafSize: 0.85 },
  { points: [[6, -2.6, -4.6], [3, -1.9, -3.8], [0.2, -2.6, -4.0], [-3.5, -2.2, -4.8]], radius: 0.1, leaves: 22, leafSize: 0.9 },
];

function createBranch({ points, radius }: Branch, random: () => number) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const geometry = new TubeGeometry(curve, 70, radius, 9, false);
  const { position, normal, uv } = geometry.attributes;
  const p = new Vector3();
  const n = new Vector3();
  const knots = Array.from({ length: 7 }, () => random());
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    const along = uv.getX(i);
    const around = uv.getY(i) * Math.PI * 2;
    const knot = knots.reduce((sum, k) => sum + Math.exp(-(((along - k) * 34) ** 2)), 0);
    const bark = 0.16 * Math.sin(around * 3 + along * 60) + 0.1 * Math.sin(along * 170 + around);
    const taper = -0.45 * along;
    p.addScaledVector(n, radius * (bark + taper + knot * 0.45));
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return { curve, geometry };
}

/** A pointed leaf, folded along its middle and curling at the tip. */
function createLeaf() {
  const steps = 8;
  const vertices: number[] = [];
  const triangles: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const width = 0.27 * Math.sin(Math.PI * t ** 0.8) * (1 - 0.25 * t);
    const curl = -0.22 * t * t;
    vertices.push(-width, curl + width * 0.45, t, 0, curl, t, width, curl + width * 0.45, t);
    if (i < steps) {
      const a = i * 3;
      triangles.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

/** The branch the moth sits on and the leaves around it. */
export function createPlace() {
  const random = createRandom(23);
  const root = new Group();
  const bark = createInk({ tone: 0.36, rim: 0.16, fade: [2, 11] });
  const green = createInk({ tone: 0.5, rim: 0.2, fade: [2, 12] });
  const leaf = createLeaf();
  const placements: Matrix4[] = [];

  for (const branch of BRANCHES) {
    const { curve, geometry } = createBranch(branch, random);
    root.add(new Mesh(geometry, bark));
    for (let i = 0; i < branch.leaves; i++) {
      const t = 0.12 + (0.88 * (i + 0.7 * random())) / branch.leaves;
      const along = curve.getTangentAt(Math.min(t, 1));
      const out = new Vector3(random() - 0.5, random() - 0.5, (random() - 0.5) * 0.7).normalize();
      const direction = along.multiplyScalar(0.7).add(out).normalize();
      const turn = new Quaternion()
        .setFromUnitVectors(new Vector3(0, 0, 1), direction)
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), random() * Math.PI * 2));
      const size = branch.leafSize * (0.6 + 0.6 * random());
      placements.push(new Matrix4().compose(curve.getPointAt(Math.min(t, 1)), turn, new Vector3(size, size, size)));
    }
  }
  const leaves = new InstancedMesh(leaf, green, placements.length);
  placements.forEach((matrix, i) => leaves.setMatrixAt(i, matrix));
  leaves.frustumCulled = false;
  root.add(leaves);

  return {
    root,
    light(value: number) {
      root.visible = value > 0.005;
      bark.uniforms.light.value = value;
      green.uniforms.light.value = value;
    },
    dispose() {
      root.traverse((node) => node instanceof Mesh && node.geometry.dispose());
      leaves.dispose();
      bark.dispose();
      green.dispose();
    },
  };
}

const DUST = 70;

/** Scales that drift down from the wings, one character each. */
export function createDust() {
  const random = createRandom(91);
  const start = new Float32Array(DUST * 3);
  const seed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    start.set([(random() < 0.5 ? -1 : 1) * (0.2 + 0.75 * random()), (random() - 0.3) * 0.5, 0.1 * random()], i * 3);
    seed[i] = random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(start, 3));
  geometry.setAttribute("seed", new BufferAttribute(seed, 1));
  const material = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    uniforms: { time: { value: 0 }, light: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float seed;
      uniform float time;
      varying float vAge;
      void main() {
        float life = 7.0 + 6.0 * seed;
        vAge = fract(time / life + seed * 7.31);
        vec3 at = position;
        at.y -= vAge * (0.9 + 0.9 * seed);
        at.x += 0.12 * sin(vAge * 9.0 + seed * 40.0);
        at.z += 0.25 * vAge * (seed - 0.3);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
        gl_PointSize = 1.0;
      }`,
    fragmentShader: /* glsl */ `
      uniform float light;
      varying float vAge;
      void main() {
        float value = 0.42 * light * smoothstep(0.0, 0.08, vAge) * (1.0 - vAge);
        gl_FragColor = vec4(value, 0.0, 0.0, 1.0);
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(time: number, light: number) {
      points.visible = light > 0.01;
      material.uniforms.time.value = time;
      material.uniforms.light.value = light;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
