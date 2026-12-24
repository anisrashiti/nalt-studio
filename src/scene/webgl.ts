/** False without WebGL, and when the browser would draw it without a graphics card. */
export const webglIsFast = (canvas: HTMLCanvasElement | OffscreenCanvas) =>
  Boolean(canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }));
