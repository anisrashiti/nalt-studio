/** One moment of the film. Plain numbers, so any two can be blended. */
export type Shot = {
  /** Camera position, the point it looks at, and its angle of view. */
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
  /** How far the wings beat, and how many times a second. */
  beat: number;
  pace: number;
  /** Brightness of the moth, and of the branch and leaves. */
  light: number;
  place: number;
  /** 0 the moth follows the shot, 1 it sits exactly on `target`. */
  land: number;
  /** 0 the scene is black and stops rendering, 1 fully lit. */
  visible: number;
};

export type Rect = { x: number; y: number; width: number; height: number };

/** Written by the timeline, read by the stage. Neither knows the other. */
export type SceneState = {
  shot: Shot;
  /** Screen shape the shot was framed for. Narrower screens see a wider angle. */
  aspect: number;
  /** Where the chevron of the wordmark is on screen, in CSS pixels. */
  target: Rect | null;
  /** Text the characters must stay quiet behind, in CSS pixels. */
  quiet: readonly Rect[];
};
