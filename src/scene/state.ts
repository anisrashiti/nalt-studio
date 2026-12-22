/**
 * Everything the scroll timeline may change, as plain numbers. The timeline
 * writes it, the stage reads it once per frame, and neither knows the other.
 */
export type Shot = {
  /** Camera position and the point it looks at. */
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fov: number;
  /** Moves the picture on screen, as a share of the screen. Right and up. */
  panX: number;
  panY: number;
  /** Moth position and rotation (radians). */
  mothX: number;
  mothY: number;
  mothZ: number;
  pitch: number;
  yaw: number;
  roll: number;
  /** 0 wings spread, 1 swept back into the chevron shape. */
  fold: number;
  /** How much the wings beat while the page is still. */
  beat: number;
  /** Brightness of the moth, and of the branch and leaves. */
  light: number;
  place: number;
};

export type Rect = { x: number; y: number; width: number; height: number };

export type SceneState = {
  shot: Shot;
  /** 0 the scene is black and stops rendering, 1 fully lit. */
  visible: number;
  /** 0 the moth follows the shot, 1 it sits exactly on `target`. */
  land: number;
  /** Where the chevron of the wordmark is on screen, in CSS pixels. */
  target: Rect | null;
  /** Text the characters must stay quiet behind, in CSS pixels. */
  quiet: readonly Rect[];
};
