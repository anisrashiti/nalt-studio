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

/**
 * The branch the feet hold, in the directions of the sitting moth: x across, y
 * along its back and z towards its head. It passes just under the body.
 */
const PERCH: Branch[] = [
  { points: [[0.5, -1.1, -5], [0.15, -0.55, -2.4], [0, -0.46, -0.7], [0, -0.46, 0.5], [-0.1, -0.55, 1.5], [-0.4, -0.75, 3]], radius: 0.085, leaves: 0, leafSize: 0 },
  { points: [[0.1, -0.5, -1.8], [0.3, -0.25, -2.3], [0.35, 0.1, -2.8], [0.2, 0.3, -3.4]], radius: 0.026, leaves: 7, leafSize: 0.42 },
  { points: [[-0.05, -0.45, 1.1], [-0.2, -0.75, 1.4], [-0.25, -1.1, 1.55], [-0.2, -1.5, 1.6]], radius: 0.024, leaves: 8, leafSize: 0.42 },
];

/** Branches further back, so the camera has depth. */
const BACKGROUND: Branch[] = [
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

/** Where the moth sits, and how the branch is doing. */
type Seat = { position: Vector3; quaternion: Quaternion; height: number; light: number; shed: number };

/** Bits of bark that come loose when the moth jumps. */
const BARK = 46;

/** How far the branch tips over for every unit it is pushed up or down. */
const BEND = 0.22;

/** The branch the moth sits on and the leaves around it. */
export function createPlace() {
  const random = createRandom(23);
  const bark = createInk({ tone: 0.36, rim: 0.16, fade: [2, 11] });
  const green = createInk({ tone: 0.5, rim: 0.2, fade: [2, 12] });
  const leaf = createLeaf();

  const grow = (branches: Branch[]) => {
    const root = new Group();
    const placements: Matrix4[] = [];
    for (const branch of branches) {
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
    return root;
  };

  const perch = grow(PERCH);
  const background = grow(BACKGROUND);
  const loose = createBark(random);
  const root = new Group().add(background, perch, loose.points);
  // Drawn first and then taken out of the depth, so it never covers the moth.
  root.traverse((node) => (node.renderOrder = -1));
  const last = perch.children.at(-1)!;
  last.renderOrder = -0.5;
  last.onAfterRender = (renderer) => renderer.clearDepth();

  const bend = new Quaternion();
  const across = new Vector3(1, 0, 0);

  return {
    root,
    perch,
    /** Puts the branch under the sitting moth, and moves it up or down from there. */
    arrange({ position, quaternion, height, light, shed }: Seat) {
      root.visible = light > 0.005;
      bark.uniforms.light.value = light;
      green.uniforms.light.value = light;
      loose.points.position.copy(position);
      loose.points.quaternion.copy(quaternion);
      loose.fall(shed);
      background.position.set(0, height, 0);
      perch.position.copy(position).y += height;
      perch.quaternion.copy(quaternion).multiply(bend.setFromAxisAngle(across, -BEND * Math.max(-0.4, height)));
      perch.updateMatrixWorld(true);
    },
    dispose() {
      root.traverse((node) => {
        if (node instanceof Mesh) node.geometry.dispose();
        if (node instanceof InstancedMesh) node.dispose();
      });
      loose.dispose();
      bark.dispose();
      green.dispose();
    },
  };
}

/** Bark that falls from under the feet, as far as `shed` says. */
function createBark(random: () => number) {
  const start = new Float32Array(BARK * 3);
  const seed = new Float32Array(BARK);
  for (let i = 0; i < BARK; i++) {
    start.set([(random() - 0.5) * 0.16, -0.4, (random() - 0.5) * 1.1], i * 3);
    seed[i] = random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(start, 3));
  geometry.setAttribute("seed", new BufferAttribute(seed, 1));
  const material = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: { shed: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float seed;
      uniform float shed;
      varying float vLight;
      void main() {
        float spin = seed * 40.0;
        vec4 at = modelMatrix * vec4(position, 1.0);
        at.y += shed * (0.5 * fract(seed * 17.0) - 0.05) - shed * shed * (1.0 + 1.1 * seed);
        at.x += shed * 0.5 * cos(spin);
        at.z += shed * 0.35 * sin(spin);
        vLight = smoothstep(0.0, 0.06, shed) * (1.0 - smoothstep(0.55, 1.0, shed)) * (0.35 + 0.6 * fract(seed * 5.0));
        gl_Position = projectionMatrix * viewMatrix * at;
        gl_PointSize = 1.0;
      }`,
    fragmentShader: /* glsl */ `
      varying float vLight;
      void main() { gl_FragColor = vec4(vLight, 0.0, 0.0, 1.0); }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    fall(shed: number) {
      points.visible = shed > 0 && shed < 1;
      material.uniforms.shed.value = shed;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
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
