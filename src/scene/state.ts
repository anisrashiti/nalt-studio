/** Where the scene is seen from while the moth sits. */
export type View = {
  /** Position of the camera. It looks at the branch, at 0, 0, 0. */
  position: [x: number, y: number, z: number];
  /** Vertical angle of view, in degrees. */
  fov: number;
  /** Moves the picture on screen, as a share of the screen. Right and up. */
  pan: [x: number, y: number];
};

/** Where the view is now: its place in the scene, and how far it has swung round, in radians. */
export type Camera = { position: [x: number, y: number, z: number]; turn: number };

/** The dust the moth leaves: how many of its last places are kept, and how far apart in screens of scroll. */
export const TRAIL = { count: 12, gap: 0.055 };

/** One moment of the flight. Plain numbers, so any two can be blended. */
export type Shot = {
  /** Middle of the moth on screen, from -0.5 to 0.5. Right and up. */
  mothX: number;
  mothY: number;
  /** Distance from the camera, which decides how large the moth looks. */
  mothZ: number;
  /**
   * How the moth is turned, in radians. All zero is head up with its back to
   * the camera. Yaw turns the head clockwise on screen, pitch tips it away
   * from the camera below zero, and roll banks it to one side.
   */
  yaw: number;
  pitch: number;
  roll: number;
  /** 0 the three turns above are used as they are, 1 they come from the path. See path.ts. */
  lead: number;
  /** 0 the view holds still, 1 it goes along with the moth, more slowly. */
  follow: number;
  /** How far the view has swung round the moth, in radians. */
  swing: number;
  /** 0 wings spread, 1 swept right back. */
  fold: number;
  /** How far the wings are raised above level, in radians. The beat comes on top. */
  raise: number;
  /** 1 the feet hold the branch, 0 the legs are tucked under the body. */
  grip: number;
  /** 0 the moth sits, 1 it is in the air: it hovers and beats its wings. */
  air: number;
  /** Brightness of the branch and leaves. */
  place: number;
  /** Height of the branch above its resting place, in scene units. */
  branch: number;
  /** 0 to 1, the fall of the bark that the jump knocks off the branch. */
  shed: number;
  /** 0 the scene is black and stops rendering, 1 fully lit. */
  visible: number;
};

export type Rect = { x: number; y: number; width: number; height: number };

/** Text the characters stay quiet behind. `strength` is how much of their light they lose, 0 to 1. */
export type Quiet = Rect & { strength: number };

/** Written by the timeline, read by the stage. Neither knows the other. */
export type SceneState = {
  view: View;
  camera: Camera;
  shot: Shot;
  /** The shot in which the moth sits. The branch is placed under it. */
  perch: Shot;
  /** Screen shape the view was framed for. Narrower screens see a wider angle. */
  aspect: number;
  /** The last places of the moth in the scene, newest first. */
  trail: [x: number, y: number, z: number][];
  quiet: readonly Quiet[];
  /** The moth is too small for the characters of the page, so it is drawn on a small area with its own. */
  small: boolean;
};
