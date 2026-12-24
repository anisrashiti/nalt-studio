import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Points, Quaternion, ShaderMaterial, Vector3, type IUniform } from "three";
import { createAir } from "./plantInk";
import { createRandom } from "./random";
import { TRAIL, type SceneState } from "./state";
import { growLayer, type Layer } from "./tree";

/**
 * The branch the feet hold, in the directions of the sitting moth: x across, y
 * along its back and z towards its head. It passes just under the body.
 */
const PERCH: Layer = {
  look: { most: 0.42, fade: [3, 14] },
  boughs: [
    { points: [[0.5, -1.1, -5], [0.15, -0.55, -2.4], [0, -0.46, -0.7], [0, -0.46, 0.5], [-0.1, -0.55, 1.5], [-0.4, -0.75, 3]], radius: 0.085 },
    { points: [[0.1, -0.5, -1.8], [0.3, -0.25, -2.3], [0.35, 0.1, -2.8], [0.2, 0.3, -3.4]], radius: 0.026, leaves: 7, leafSize: 0.42 },
    { points: [[-0.05, -0.45, 1.1], [-0.2, -0.75, 1.4], [-0.25, -1.1, 1.55], [-0.2, -1.5, 1.6]], radius: 0.024, leaves: 8, leafSize: 0.42 },
  ],
};

/** The rest of the tree. The view travels from x 0 to 8, always at a z of 2 to 5. */
const GARDEN: Layer[] = [
  // Far: another tree, faint and slow.
  {
    look: { most: 0.23, fade: [12, 21] },
    boughs: [
      { points: [[2.5, -9, -10], [2.8, -2, -10], [2.2, 4, -10.5], [3, 11, -11]], radius: 0.6 },
      { points: [[2.7, -1.5, -10], [6, 1.2, -10], [11, 2.4, -11], [17, 5, -12]], radius: 0.24, twigs: 7, leafSize: 1.5 },
      { points: [[2.4, 2, -10.3], [-2, 4, -10], [-8, 4.4, -10]], radius: 0.22, twigs: 6, leafSize: 1.5 },
      { points: [[1.5, -7, -9.5], [6, -5, -10], [13, -6, -11]], radius: 0.2, twigs: 5, leafSize: 1.5 },
      { points: [[-9, -4, -9], [-3, -3.2, -9], [2.5, -4.4, -9.5]], radius: 0.2, twigs: 6, leafSize: 1.5 },
    ],
  },
  // Middle: the tree of the perch, where the moth flies.
  {
    look: { most: 0.42, fade: [7, 16] },
    boughs: [
      { points: [[-4.8, -7, -2.4], [-4.4, -1.8, -2.4], [-4.8, 3, -3], [-4, 8, -3.4]], radius: 0.5 },
      { points: [[-4.5, -2, -2.5], [-2, -0.5, -3.4], [1, 1.5, -4.6], [4, 2.9, -5.4], [9, 3.6, -6.4]], radius: 0.2, twigs: 7, leafSize: 0.85 },
      { points: [[0.6, 1.25, -4.5], [2.6, 0.7, -5.2], [5.4, -0.3, -5.8], [9, -2, -6.2]], radius: 0.12, twigs: 5, leafSize: 0.8 },
      { points: [[-4.5, -4, -2.4], [-1, -3.2, -3.2], [3.2, -3.6, -3.8], [7.5, -2.8, -5]], radius: 0.14, twigs: 6, leafSize: 0.85 },
      { points: [[-4.6, -6, -2.6], [-1, -5.2, -3.8], [2.6, -4.7, -4.6], [7, -5.6, -5.6]], radius: 0.17, twigs: 6, leafSize: 0.9 },
      { points: [[2.2, -4.75, -4.5], [3.6, -3.2, -4.4], [4.6, -1.7, -4.8], [6.5, -0.4, -5.6]], radius: 0.1, twigs: 4, leafSize: 0.8 },
      { points: [[4, 2.9, -5.4], [7, 5.2, -6.2], [12, 6.4, -7], [19, 9.5, -9]], radius: 0.15, twigs: 6, leafSize: 0.95 },
    ],
  },
  // Near: a few large leaves that pass close by at the edges of the screen.
  {
    look: { most: 0.34, fade: [4, 7] },
    boughs: [
      { points: [[-1.6, 1.6, 1.5], [-1.25, 1.2, 1.6], [-0.95, 1.02, 1.7]], radius: 0.025, leaves: 4, leafSize: 0.6 },
      { points: [[2.6, 2.1, 0.6], [2.2, 1.5, 0.8], [1.9, 1.15, 0.9]], radius: 0.03, leaves: 4, leafSize: 0.75 },
      { points: [[3.8, -3.2, 2.3], [3.1, -2.8, 2.6], [2.5, -2.5, 2.8]], radius: 0.03, leaves: 4, leafSize: 0.6 },
      { points: [[1.2, 0.4, 2.4], [1.7, 0.7, 2.2], [2.1, 1, 2.1]], radius: 0.03, leaves: 4, leafSize: 0.6 },
      { points: [[5.6, 4.6, 1.6], [5.1, 4, 1.8], [4.5, 3.7, 1.9]], radius: 0.03, leaves: 4, leafSize: 0.7 },
      { points: [[5.6, 1, 0.2], [5, 1.5, 0.4], [4.4, 1.9, 0.5]], radius: 0.03, leaves: 5, leafSize: 0.8 },
    ],
  },
];

/** How far the branch tips over for every unit it is pushed up or down. */
const BEND = 0.22;

/** Single characters that float or fall. `move` sets `at`, in the scene, and `glow`. */
function createSpecks(places: number[], random: () => number, uniforms: Record<string, IUniform>, head: string, move: string) {
  const count = places.length / 3;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  geometry.setAttribute("seed", new BufferAttribute(Float32Array.from({ length: count }, random), 1));
  const material = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      attribute float seed;
      varying float vLight;
      ${head}
      void main() {
        vec3 at = (modelMatrix * vec4(position, 1.0)).xyz;
        float glow = 0.0;
        ${move}
        vLight = glow;
        gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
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
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

const scatter = (count: number, place: () => number[]) => Array.from({ length: count }, place).flat();

/** Bark that falls from under the feet when the moth jumps, as far as `shed` says. */
function createBark(random: () => number, shed: IUniform<number>) {
  const places = scatter(46, () => [(random() - 0.5) * 0.16, -0.4, (random() - 0.5) * 1.1]);
  return createSpecks(places, random, { shed }, "uniform float shed;", /* glsl */ `
    float spin = seed * 40.0;
    at.y += shed * (0.5 * fract(seed * 17.0) - 0.05) - shed * shed * (1.0 + 1.1 * seed);
    at.x += shed * 0.5 * cos(spin);
    at.z += shed * 0.35 * sin(spin);
    glow = smoothstep(0.0, 0.06, shed) * (1.0 - smoothstep(0.55, 1.0, shed)) * (0.35 + 0.6 * fract(seed * 5.0));`);
}

/** Pollen that hangs in the air along the way of the moth. */
function createPollen(random: () => number, uniforms: Record<string, IUniform>) {
  const places = scatter(80, () => [-3 + 15 * random(), -3.5 + 8 * random(), -5 + 6.5 * random()]);
  return createSpecks(places, random, uniforms, "uniform float time; uniform float light;", /* glsl */ `
    float turn = time * (0.1 + 0.12 * seed) + seed * 50.0;
    at += 0.3 * vec3(sin(turn), 0.7 * sin(turn * 1.3 + 2.0), cos(turn * 0.8));
    glow = 0.2 * light * (0.6 + 0.4 * sin(turn * 3.0));`);
}

/** Scales that drift down from the wings. Each stays where the moth lost it. */
export function createDust() {
  const random = createRandom(91);
  const uniforms = {
    time: { value: 0 },
    light: { value: 1 },
    trail: { value: Array.from({ length: TRAIL.count }, () => new Vector3()) },
  };
  const places = scatter(110, () => [(random() < 0.5 ? -1 : 1) * (0.2 + 0.75 * random()), (random() - 0.3) * 0.5, 0.1 * random()]);
  const specks = createSpecks(places, random, uniforms, `uniform float time; uniform float light; uniform vec3 trail[${TRAIL.count}];`, /* glsl */ `
    // How long ago it came off: 0 just now, 1 at the end of the trail.
    float ago = fract(seed * 23.7) * fract(seed * 23.7);
    float place = ago * ${(TRAIL.count - 1).toFixed(1)};
    int i = int(place);
    vec3 origin = mix(trail[i], trail[min(i + 1, ${TRAIL.count - 1})], fract(place));
    float life = 7.0 + 6.0 * seed;
    float age = fract(time / life + seed * 7.31);
    at = origin + position * mix(1.0, 0.35, smoothstep(0.0, 0.3, ago));
    at.y -= age * (0.9 + 0.9 * seed) + 0.5 * ago;
    at.x += 0.12 * sin(age * 9.0 + seed * 40.0);
    at.z += 0.25 * age * (seed - 0.3);
    glow = 0.6 * light * smoothstep(0.0, 0.08, age) * (1.0 - age) * (1.0 - 0.6 * ago);`);
  return {
    ...specks,
    update(time: number, light: number, trail: SceneState["trail"]) {
      specks.points.visible = light > 0.01;
      uniforms.time.value = time;
      uniforms.light.value = light;
      uniforms.trail.value.forEach((place, i) => trail[i] && place.set(...trail[i]));
    },
  };
}

/** Where the moth sits, and how the garden is doing. */
type Scene = { seat: { position: Vector3; quaternion: Quaternion }; moth: Vector3; height: number; light: number; shed: number; clearing: number; rush: number; time: number };

/** The branch the moth sits on and the garden around it. */
export function createPlace() {
  const random = createRandom(23);
  const air = createAir();
  const perch = growLayer(PERCH, air, random);
  const garden = GARDEN.map((layer) => growLayer(layer, air, random));
  const shed = { value: 0 };
  const loose = createBark(random, shed);
  const pollen = createPollen(random, { time: air.time, light: air.light });

  // Drawn from far to near, and then taken out of the depth, so plants never cover the moth.
  const root = new Group().add(...garden.map((layer) => layer.root), perch.root, loose.points, pollen.points);
  root.traverse((node) => (node.renderOrder = -1));
  const last = perch.root.children.at(-1)!;
  last.renderOrder = -0.5;
  last.onAfterRender = (renderer) => renderer.clearDepth();

  const bend = new Quaternion();
  const across = new Vector3(1, 0, 0);

  return {
    root,
    perch: perch.root,
    /** Puts the branch under the sitting moth, and moves it up or down from there. */
    arrange(scene: Scene) {
      const { seat, height } = scene;
      root.visible = scene.light > 0.005;
      air.light.value = scene.light;
      air.time.value = scene.time;
      air.moth.value.copy(scene.moth);
      air.clearing.value = scene.clearing;
      // The jump shakes the leaves around the perch, and a passing moth those on its way.
      air.stir.value = Math.max(4 * scene.shed * (1 - scene.shed), scene.rush);
      shed.value = scene.shed;
      loose.points.visible = scene.shed > 0 && scene.shed < 1;
      loose.points.position.copy(seat.position);
      loose.points.quaternion.copy(seat.quaternion);
      perch.root.position.copy(seat.position).y += height;
      perch.root.quaternion.copy(seat.quaternion).multiply(bend.setFromAxisAngle(across, -BEND * Math.max(-0.4, height)));
      perch.root.updateMatrixWorld(true);
    },
    dispose() {
      for (const part of [perch, ...garden, loose, pollen]) part.dispose();
    },
  };
}
