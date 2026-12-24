import { DoubleSide, ShaderMaterial, Vector3 } from "three";

/** What all plants share, so one change reaches every distance at once. */
export type Air = {
  light: { value: number };
  time: { value: number };
  moth: { value: Vector3 };
  /** How much plants behind the moth make way for it, 0 to 1. */
  clearing: { value: number };
  /** How hard the leaves near the moth shake, 0 to 1. */
  stir: { value: number };
};

export const createAir = (): Air => ({
  light: { value: 1 },
  time: { value: 0 },
  moth: { value: new Vector3() },
  clearing: { value: 0 },
  stir: { value: 0 },
});

export type PlantLook = {
  /** The brightest a plant at this distance can be. The moth goes up to 1. */
  most: number;
  /** Distances from the view between which it fades into the dark. */
  fade: [near: number, far: number];
};

const vertexShader = /* glsl */ `
uniform float time;
uniform float stir;
uniform vec3 moth;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying float vDepth;
varying float vSeed;
void main() {
  vUv = uv;
  vec4 local = vec4(position, 1.0);
  vec3 facing = normal;
  vSeed = 0.0;
  #ifdef LEAF
    local = instanceMatrix * local;
    facing = mat3(instanceMatrix) * facing;
    vec4 stem = modelMatrix * instanceMatrix[3];
    vSeed = fract(dot(stem.xyz, vec3(12.99, 78.23, 37.72)));
  #endif
  vec4 world = modelMatrix * local;
  #ifdef LEAF
    vec3 away = stem.xyz - moth;
    float gust = stir * exp(-dot(away, away) * 0.45);
    float phase = vSeed * 6.283;
    float swing = 0.035 * sin(time * (0.7 + 0.5 * vSeed) + phase) + 0.16 * gust * sin(time * (13.0 + 5.0 * vSeed) + phase);
    float size = length(instanceMatrix[2].xyz);
    world.xyz += vec3(0.6, 1.0, 0.3) * swing * size * position.z * position.z;
  #endif
  vNormal = mat3(modelMatrix) * facing;
  vView = cameraPosition - world.xyz;
  vec4 eye = viewMatrix * world;
  vDepth = -eye.z;
  gl_Position = projectionMatrix * eye;
}`;

const fragmentShader = /* glsl */ `
uniform float light;
uniform float most;
uniform float clearing;
uniform vec3 moth;
uniform vec2 fade;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying float vDepth;
varying float vSeed;

float random(vec2 at) { return fract(sin(dot(at, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 at) {
  vec2 cell = floor(at);
  vec2 f = fract(at);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(random(cell), random(cell + vec2(1.0, 0.0)), f.x),
    mix(random(cell + vec2(0.0, 1.0)), random(cell + vec2(1.0, 1.0)), f.x), f.y);
}
/** 1 on a line at every whole number, as wide as said. Gone where it is finer than a character. */
float lines(float at, float width) {
  float step = fwidth(at);
  float line = 1.0 - smoothstep(width, width + 0.18, abs(fract(at + 0.5) - 0.5));
  return line * (1.0 - smoothstep(0.35, 0.8, step));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  if (dot(n, v) < 0.0) n = -n;
  float tone;
  #ifdef LEAF
    // x runs from edge to edge, -1 to 1, and y from the stem to the tip.
    float across = abs(vUv.x);
    float torn = noise(vec2(vUv.y * 9.0 + vSeed * 50.0, vUv.x > 0.0 ? 3.0 : 9.0));
    if (across > 1.02 - 0.55 * smoothstep(0.55, 0.95, torn)) discard;
    float hole = noise(vec2(vUv.x * 3.0, vUv.y * 7.0) + vSeed * 90.0);
    if (hole > 0.93 && across > 0.2) discard;
    float veins = max(lines(vUv.y * 7.0 - across * 2.2, 0.1), 1.0 - smoothstep(0.05, 0.16, across));
    tone = 0.3 + 0.22 * noise(vUv * vec2(2.0, 5.0) + vSeed * 20.0) + 0.75 * veins;
    tone *= 0.7 + 0.6 * vSeed;
  #else
    // x runs along the branch in scene units, and y counts the grooves around it.
    float wander = noise(vec2(vUv.x * 2.6, vUv.y * 0.7)) * 1.6 + noise(vec2(vUv.x * 9.0, vUv.y)) * 0.5;
    float groove = lines(vUv.y + wander, 0.13) * step(0.22, noise(vec2(vUv.x * 5.0, floor(vUv.y + wander + 0.5) * 7.0)));
    tone = (0.5 + 0.55 * noise(vec2(vUv.x * 7.0, vUv.y * 1.3))) * (1.0 - 0.7 * groove);
    // Knots: a dark eye in a pale ring, here and there.
    vec2 spot = vec2(vUv.x / 1.3, vUv.y / 5.0);
    vec2 home = floor(spot);
    float chance = random(home + 0.5);
    vec2 off = (fract(spot) - 0.5 - 0.3 * (vec2(random(home + 7.0), random(home + 13.0)) - 0.5)) * vec2(1.3 * 9.0, 5.0);
    float ring = length(off);
    if (chance > 0.45) tone = mix(tone, ring < 0.55 ? 0.05 : 1.25, 1.0 - smoothstep(1.0, 1.5, ring));
  #endif

  float key = pow(clamp(dot(n, normalize(vec3(-0.35, 0.85, 0.45))) * 0.6 + 0.4, 0.0, 1.0), 1.6);
  float edge = pow(1.0 - abs(dot(n, v)), 2.5) * clamp(dot(n, normalize(vec3(0.55, 0.45, -0.75))), 0.0, 1.0);
  float value = tone * (0.16 + 0.85 * key) + 0.25 * edge;
  value = most * (1.0 - exp(-value * 2.4));
  value *= light * (1.0 - smoothstep(fade.x, fade.y, vDepth));
  // Darker around the moth as it shows on screen, so its outline stands out.
  vec3 sight = moth - cameraPosition;
  float beside = length(cross(v, normalize(sight))) * length(sight);
  value *= 1.0 - clearing * (1.0 - smoothstep(0.5, 1.7, beside));
  gl_FragColor = vec4(clamp(value, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

/** The surface of bark, or of leaves. Like ink.ts it writes light, not colour. */
export function createPlantInk(kind: "bark" | "leaf", { most, fade }: PlantLook, air: Air) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    defines: kind === "leaf" ? { LEAF: "" } : {},
    uniforms: { ...air, most: { value: most }, fade: { value: fade } },
  });
}
