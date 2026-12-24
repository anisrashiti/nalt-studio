import {
  Color,
  GLSL3,
  HalfFloatType,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  RawShaderMaterial,
  Scene,
  Vector2,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  type Camera,
  type Object3D,
  type Texture,
} from "three";
import { createGlyphAtlas, LETTER_LEVEL } from "./glyphs";
import { pause } from "./pause";
import type { Quiet } from "./state";

const MAX_QUIET = 12;

export type CharacterRendererOptions = {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  fontFamily: string;
  colours: { background: string; ink: string; signal: string };
};

export type Size = { width: number; height: number; pixelRatio: number; cell: [number, number] };

const vertexShader = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/**
 * Keeps characters still. A cell keeps its character until the light has
 * clearly moved past the edge of its band, and then not again right away. In
 * fast flight that would smear the moth into the dark, so it eases off there.
 * x: smoothed light, y: current level, z: orange, w: seconds since change.
 */
const settleShader = /* glsl */ `
precision highp float;
uniform sampler2D light;
uniform sampler2D previous;
uniform float delta;
uniform float reset;
uniform float motion;
out vec4 result;
const float LEVELS = ${LETTER_LEVEL}.0;
void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  vec4 now = texelFetch(light, cell, 0);
  vec4 before = texelFetch(previous, cell, 0);
  float raw = pow(clamp(now.r, 0.0, 1.0), 0.8) * (LEVELS + 0.6);
  if (reset > 0.5) { result = vec4(raw, floor(raw), now.g, 1.0); return; }
  float follow = 1.0 - exp(-delta * mix(22.0, 90.0, motion));
  float value = mix(before.x, raw, follow);
  float level = before.y;
  float age = before.w + delta;
  bool past = value > level + 1.18 || value < level - 0.18;
  if (past && age > 0.07 * (1.0 - motion)) { level = floor(value); age = 0.0; }
  result = vec4(value, clamp(level, 0.0, LEVELS), mix(before.z, now.g, follow), min(age, 1.0));
}`;

const characterShader = /* glsl */ `
precision highp float;
uniform sampler2D cells;
uniform sampler2D glyphs;
uniform ivec2 cellSize;
uniform vec3 background;
uniform vec3 ink;
uniform vec3 signal;
uniform float visible;
uniform vec4 quiet[${MAX_QUIET}];
uniform float quietStrength[${MAX_QUIET}];
uniform int quietCount;
uniform vec2 quietEdge;
out vec4 result;
const int LETTERS = ${LETTER_LEVEL};
void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  ivec2 cell = pixel / cellSize;
  vec4 state = texelFetch(cells, cell, 0);
  int level = int(state.y + 0.5);
  if (level >= LETTERS) level = LETTERS + (cell.x + cell.y * 2) % 4;
  float shape = texelFetch(glyphs, ivec2(level * cellSize.x, 0) + pixel % cellSize, 0).a;

  float strength = clamp(state.x / float(LETTERS), 0.0, 1.0);
  float opacity = mix(0.22, 1.0, smoothstep(0.05, 0.8, strength));

  // Fade the characters behind text, by whole cells, with a soft edge.
  vec2 centre = (vec2(cell) + 0.5) * vec2(cellSize);
  float cover = 0.0;
  for (int i = 0; i < quietCount; i++) {
    vec2 gap = max(max(quiet[i].xy - centre, centre - quiet[i].zw), 0.0);
    cover = max(cover, quietStrength[i] * (1.0 - smoothstep(0.0, 1.0, length(gap / quietEdge))));
  }
  opacity *= mix(1.0, 0.19, cover);

  vec3 colour = mix(ink, signal, smoothstep(0.25, 0.6, state.z));
  result = vec4(mix(background, colour, shape * opacity * visible), 1.0);
}`;

/**
 * Draws a scene as text. The scene is rendered with one pixel per character,
 * then a full screen pass turns each pixel's brightness into a character.
 */
export function createCharacterRenderer({ canvas, fontFamily, colours }: CharacterRendererOptions) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.autoClear = false;
  // Reading shader errors makes the page wait for the graphics driver.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setClearColor(0x000000, 1);

  const target = { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false };
  const light = new WebGLRenderTarget(1, 1, { ...target, samples: 4 });
  const state = { ...target, type: HalfFloatType, depthBuffer: false };
  let settled = new WebGLRenderTarget(1, 1, state);
  let previous = new WebGLRenderTarget(1, 1, state);

  const srgb = (value: string) => new Color().setStyle(value, "").toArray();
  const settle = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader: settleShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      light: { value: light.texture },
      previous: { value: null as Texture | null },
      delta: { value: 0 },
      reset: { value: 1 },
      motion: { value: 0 },
    },
  });
  const characters = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader: characterShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      cells: { value: null as Texture | null },
      glyphs: { value: null as Texture | null },
      cellSize: { value: new Vector2(1, 1) },
      background: { value: srgb(colours.background) },
      ink: { value: srgb(colours.ink) },
      signal: { value: srgb(colours.signal) },
      visible: { value: 1 },
      quiet: { value: Array.from({ length: MAX_QUIET }, () => new Vector4()) },
      quietStrength: { value: new Array<number>(MAX_QUIET).fill(0) },
      quietCount: { value: 0 },
      quietEdge: { value: new Vector2(1, 1) },
    },
  });

  const plane = new PlaneGeometry(2, 2);
  const screen = new Mesh(plane, settle);
  screen.frustumCulled = false;
  const screenScene = new Scene().add(screen);
  const screenCamera = new OrthographicCamera();
  const pass = (material: RawShaderMaterial, output: WebGLRenderTarget | null) => {
    screen.material = material;
    renderer.setRenderTarget(output);
    renderer.render(screenScene, screenCamera);
  };

  let height = 1;
  let ratio = 1;

  return {
    setSize(size: Size) {
      ratio = size.pixelRatio;
      height = size.height;
      renderer.setPixelRatio(ratio);
      renderer.setSize(size.width, size.height, false);
      const cell = size.cell.map((side) => Math.max(1, Math.round(side * ratio))) as [number, number];
      const columns = Math.ceil(canvas.width / cell[0]);
      const rows = Math.ceil(canvas.height / cell[1]);
      light.setSize(columns, rows);
      settled.setSize(columns, rows);
      previous.setSize(columns, rows);
      characters.uniforms.glyphs.value?.dispose();
      characters.uniforms.glyphs.value = createGlyphAtlas(cell[0], cell[1], fontFamily);
      characters.uniforms.cellSize.value.set(...cell);
      characters.uniforms.quietEdge.value.set(56 * ratio, 40 * ratio);
      settle.uniforms.reset.value = 1;
      // The grid may run a little past the right and top edge of the canvas.
      return { width: (columns * cell[0]) / ratio, height: (rows * cell[1]) / ratio };
    },

    /**
     * Gets everything ready for the first frame in short steps. Doing it all in
     * that frame would block the page while the driver compiles the shaders.
     */
    async prepare(scene: Scene, camera: Camera) {
      const compile = (what: Scene, from: Camera, output: WebGLRenderTarget | null) => {
        renderer.setRenderTarget(output);
        // Firefox cannot compile in the background, so it compiles right here.
        const background = renderer.extensions.has("KHR_parallel_shader_compile");
        return background ? renderer.compileAsync(what, from) : renderer.compile(what, from);
      };
      const ready = [compile(scene, camera, light)];
      for (const [material, output] of [[settle, settled], [characters, null]] as const) {
        screen.material = material;
        ready.push(compile(screenScene, screenCamera, output));
      }
      await Promise.all(ready);

      const parts: { object: Object3D; visible: boolean }[] = [];
      scene.traverse((object) => {
        if ("geometry" in object) parts.push({ object, visible: object.visible });
      });
      for (const part of parts) part.object.visible = false;
      for (const part of parts) {
        await pause();
        part.object.visible = true;
        renderer.setRenderTarget(light);
        renderer.render(scene, camera);
        part.object.visible = false;
      }
      for (const part of parts) part.object.visible = part.visible;
      await pause();
      pass(settle, settled);
      await pause();
    },

    /** `motion` is 0 while the picture holds still and 1 in fast flight. */
    render(scene: Scene, camera: Camera, frame: { delta: number; motion: number; visible: number; quiet: readonly Quiet[] }) {
      const { delta, motion, visible, quiet } = frame;
      renderer.setRenderTarget(light);
      renderer.clear();
      renderer.render(scene, camera);

      [settled, previous] = [previous, settled];
      settle.uniforms.previous.value = previous.texture;
      settle.uniforms.delta.value = delta;
      settle.uniforms.motion.value = motion;
      pass(settle, settled);
      settle.uniforms.reset.value = 0;

      characters.uniforms.cells.value = settled.texture;
      characters.uniforms.visible.value = visible;
      const count = Math.min(quiet.length, MAX_QUIET);
      characters.uniforms.quietCount.value = count;
      for (let i = 0; i < count; i++) {
        const { x, y, width, height: tall, strength } = quiet[i];
        characters.uniforms.quietStrength.value[i] = strength;
        characters.uniforms.quiet.value[i].set(
          x * ratio,
          (height - y - tall) * ratio,
          (x + width) * ratio,
          (height - y) * ratio,
        );
      }
      pass(characters, null);
    },

    /** The next frame shows the scene as it is, without easing into it. */
    reset() {
      settle.uniforms.reset.value = 1;
    },

    dispose() {
      light.dispose();
      settled.dispose();
      previous.dispose();
      characters.uniforms.glyphs.value?.dispose();
      settle.dispose();
      characters.dispose();
      plane.dispose();
      renderer.dispose();
    },
  };
}

export type CharacterRenderer = ReturnType<typeof createCharacterRenderer>;
