/** Where the scene is seen from. It holds still while the moth flies. */
export type View = {
  /** Position of the camera. It always looks at the branch, at 0, 0, 0. */
  position: [x: number, y: number, z: number];
  /** Vertical angle of view, in degrees. */
  fov: number;
  /** Moves the picture on screen, as a share of the screen. Right and up. */
  pan: [x: number, y: number];
};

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
  /** 0 wings spread, 1 swept back into the chevron shape. */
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
  /** 0 the moth follows the shot, 1 it sits exactly on `target`. */
  land: number;
  /** 0 the scene is black and stops rendering, 1 fully lit. */
  visible: number;
};

export type Rect = { x: number; y: number; width: number; height: number };

/** Text the characters stay quiet behind. `strength` follows its opacity. */
export type Quiet = Rect & { strength: number };

/** Written by the timeline, read by the stage. Neither knows the other. */
export type SceneState = {
  view: View;
  shot: Shot;
  /** The shot in which the moth sits. The branch is placed under it. */
  perch: Shot;
  /** Screen shape the view was framed for. Narrower screens see a wider angle. */
  aspect: number;
  /** Where the chevron of the wordmark is on screen, in CSS pixels. */
  target: Rect | null;
  quiet: readonly Quiet[];
};
