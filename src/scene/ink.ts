import { DoubleSide, ShaderMaterial, Vector3, type Texture } from "three";

/**
 * The surface of the moth. Plants have their own, in plantInk.ts. It writes light, not colour: red is brightness,
 * green is how orange the cell is. The character pass does the rest.
 */
export type InkOptions = {
  map?: Texture;
  /** Flat brightness for surfaces without a map. */
  tone?: number;
  /** How strongly edges catch the light from behind. */
  rim?: number;
  /** Brightness of the finished surface, compared with the others. */
  gain?: number;
  /** Soft light from the camera, so sides turned away from the key light still show. */
  fill?: number;
  /** The geometry carries a per vertex `shade`. */
  shaded?: boolean;
};

const vertexShader = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
attribute float shade;
uniform float swell;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying float vDepth;
varying float vShade;
void main() {
  vUv = uv;
  #ifdef USE_SHADE
    vShade = shade;
  #else
    vShade = 1.0;
  #endif
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #ifdef USE_SHADE
    // Only the legs and antennae are shaded this strongly.
    transformed += normal * swell * step(1.5, shade);
  #endif
  #include <skinning_vertex>
  vec4 local = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    local = instanceMatrix * local;
    objectNormal = mat3(instanceMatrix) * objectNormal;
  #endif
  vec4 world = modelMatrix * local;
  vNormal = mat3(modelMatrix) * objectNormal;
  vView = cameraPosition - world.xyz;
  vec4 eye = viewMatrix * world;
  vDepth = -eye.z;
  gl_Position = projectionMatrix * eye;
}`;

const fragmentShader = /* glsl */ `
uniform sampler2D map;
uniform float tone;
uniform float rim;
uniform float gain;
uniform float fill;
uniform float middle;
uniform float relief;
uniform vec3 keyDirection;
uniform vec3 rimDirection;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying float vDepth;
varying float vShade;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  if (dot(n, v) < 0.0) n = -n;

  float albedo = tone;
  float eye = 0.0;
  #ifdef USE_MAP
    vec3 ink = texture2D(map, vUv).rgb;
    eye = clamp((ink.r - ink.g) * 1.6, 0.0, 1.0);
    // Push the pale and dark wing bands apart.
    albedo = mix(smoothstep(0.10, 0.62, ink.g), 0.75, eye);
    albedo = 0.05 + 0.95 * albedo;
  #endif
  albedo = mix(albedo, 1.0, clamp(vShade - 1.0, 0.0, 1.0)) * min(vShade, 1.4);

  float key = pow(clamp(dot(n, keyDirection) * 0.6 + 0.4, 0.0, 1.0), 1.6);
  float edge = pow(1.0 - abs(dot(n, v)), 2.5);
  float back = edge * (0.35 + 0.65 * clamp(dot(n, rimDirection), 0.0, 1.0));
  float value = albedo * (0.10 + 1.05 * key + fill * abs(dot(n, v))) + rim * back * min(vShade, 1.4);

  // Nearer parts are brighter, so it shows which end of the moth comes first.
  // The head and antennae stay bright, also when it flies away.
  float nearer = clamp(1.0 + relief * (0.2 + middle - vDepth), 0.5, 1.7);
  value *= gain * mix(nearer, max(nearer, 1.0 + relief), clamp((vShade - 1.0) * 3.0, 0.0, 1.0));
  gl_FragColor = vec4(clamp(value, 0.0, 1.0), eye * step(0.05, value), 0.0, 1.0);
}`;

export function createInk({ map, tone = 0.5, rim = 0.5, gain = 1, fill = 0, shaded }: InkOptions) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    defines: { ...(map && { USE_MAP: "" }), ...(shaded && { USE_SHADE: "" }) },
    uniforms: {
      map: { value: map ?? null },
      tone: { value: tone },
      rim: { value: rim },
      gain: { value: gain },
      fill: { value: fill },
      middle: { value: 0 },
      relief: { value: 0 },
      swell: { value: 0 },
      keyDirection: { value: new Vector3(-0.35, 0.85, 0.45).normalize() },
      rimDirection: { value: new Vector3(0.55, 0.45, -0.75).normalize() },
    },
  });
}
