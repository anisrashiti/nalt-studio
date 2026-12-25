import { Matrix4, Object3D, Quaternion, Vector3 } from "three";

/** Where the six feet hold the branch, and where they tuck in flight. In the moth's own directions. */
const FEET = {
  F: { hold: [0.08, -0.37, 0.29], tuck: [0.1, -0.13, 0.2] },
  M: { hold: [0.09, -0.38, 0.03], tuck: [0.13, -0.15, -0.1] },
  H: { hold: [0.08, -0.38, -0.3], tuck: [0.1, -0.13, -0.34] },
} as const;

/** The real legs are too short to show the crouch and the push. */
const LEG_SCALE = 1.4;

type Joint = { node: Object3D; animated: Quaternion };
type Leg = {
  femur: Joint;
  tibia: Joint;
  foot: Object3D;
  /** The last joint of the foot. */
  toe: Object3D;
  hold: Vector3;
  tuck: Vector3;
  side: 1 | -1;
  /** The tucked pose, worked out once: it hardly changes in flight. */
  tucked?: [femur: Quaternion, tibia: Quaternion];
};

const rotation = new Matrix4();

/** Reads a matrix that is already up to date, without walking up the skeleton again. */
const place = (out: Vector3, node: Object3D) => out.setFromMatrixPosition(node.matrixWorld);

/** Turns a bone in place, by a rotation given in world directions. */
function turnInWorld(node: Object3D, turn: Quaternion, parent: Quaternion) {
  parent.setFromRotationMatrix(rotation.extractRotation(node.parent!.matrixWorld));
  node.quaternion.premultiply(parent).premultiply(turn).premultiply(parent.invert());
  node.updateWorldMatrix(false, true);
}

/**
 * The six jointed legs. Each one bends at the knee so that its foot reaches a
 * point, and stretches straight towards the point when it is too far away.
 */
export function createLegs(root: Object3D, model: Object3D) {
  root.updateMatrixWorld(true);
  const legs: Leg[] = [];
  model.traverse((node) => {
    const name = /^([FMH])_Femur_([RL])/.exec(node.name);
    if (!name) return;
    const tibia = node.children[0];
    node.scale.setScalar(LEG_SCALE);
    const joint = (bone: Object3D) => ({ node: bone, animated: bone.quaternion.clone() });
    const side = root.worldToLocal(tibia.getWorldPosition(new Vector3())).x > 0 ? 1 : -1;
    const { hold, tuck } = FEET[name[1] as keyof typeof FEET];
    const at = ([x, y, z]: readonly [number, number, number]) => new Vector3(x * side, y, z);
    let toe = tibia;
    while (toe.children.length > 0) toe = toe.children[0];
    legs.push({ femur: joint(node), tibia: joint(tibia), foot: tibia.children[0], toe, hold: at(hold), tuck: at(tuck), side });
  });

  const [hip, knee, foot, goal, held, line, bend, from, to, end] = Array.from({ length: 10 }, () => new Vector3());
  const turn = new Quaternion();
  const parent = new Quaternion();

  return {
    joints: legs.flatMap(({ femur, tibia }) => [femur, tibia]),

    /**
     * `grip` 1 holds on to `perch`, 0 tucks the legs under the body. On a branch
     * the feet wrap round it. With `tiptoe` they end on the perch instead.
     */
    reach(perch: Object3D, grip: number, tiptoe: boolean) {
      for (const leg of legs) {
        const { femur, tibia, foot: ankle, toe, hold, tuck, side, tucked } = leg;
        const reached = () => (tiptoe ? place(foot, ankle).lerp(place(end, toe), grip) : place(foot, ankle));
        if (grip === 0 && tucked) {
          femur.node.quaternion.copy(tucked[0]);
          tibia.node.quaternion.copy(tucked[1]);
          continue;
        }
        goal.copy(tuck).applyMatrix4(root.matrixWorld).lerp(held.copy(hold).applyMatrix4(perch.matrixWorld), grip);
        place(hip, femur.node);
        place(knee, tibia.node);
        reached();
        const upper = hip.distanceTo(knee);
        const lower = knee.distanceTo(foot);
        line.subVectors(goal, hip);
        const distance = Math.min(Math.max(line.length(), Math.abs(upper - lower) * 1.02), (upper + lower) * 0.995);
        line.normalize();
        goal.copy(hip).addScaledVector(line, distance);

        // The knee points out and up from the body.
        bend.set(side, 0.75, 0).transformDirection(root.matrixWorld);
        bend.addScaledVector(line, -bend.dot(line)).normalize();
        const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
        const out = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
        to.copy(line).multiplyScalar(along).addScaledVector(bend, out).normalize();
        turnInWorld(femur.node, turn.setFromUnitVectors(from.subVectors(knee, hip).normalize(), to), parent);

        place(knee, tibia.node);
        reached();
        from.subVectors(foot, knee).normalize();
        turnInWorld(tibia.node, turn.setFromUnitVectors(from, to.subVectors(goal, knee).normalize()), parent);
        if (grip === 0) leg.tucked = [femur.node.quaternion.clone(), tibia.node.quaternion.clone()];
      }
    },
  };
}
