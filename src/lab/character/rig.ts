/* A full-body pose for the side view, for workouts that need more than a
   bounce (push-ups, sit-ups, dips, pull-ups, walking, running).

   Same drawing units as the character: x = 0 is the middle, the ground is at
   y = 280, the character faces right. The torso is placed by the hip and its
   angle; arms start at the shoulders and legs at the hips, and each limb is
   given either an end point (the elbow or knee is worked out) or two angles. */

export interface Pt {
  x: number;
  y: number;
}

export type Limb =
  /** Reach for a point. `body`: the point is in the body's own frame (it tilts with the torso).
   *  `side`: which way the middle joint bends (legs 1 = knee forward; arms -1 = elbow back). */
  | { to: Pt; side?: 1 | -1; body?: boolean }
  /** Upper and lower bone angles in degrees from straight down; forward (right) is positive. */
  | { angles: [number, number] };

export type Prop =
  /** Pull-up bar seen from its end: the hands hold it at `at`. */
  | { kind: 'bar'; at: Pt }
  /** Dip rail at height `y`, running from x1 to x2. */
  | { kind: 'rail'; y: number; x1: number; x2: number }
  /** Exercise mat on the floor. */
  | { kind: 'mat'; x1: number; x2: number };

export interface Rig {
  hip: Pt;
  /** Torso angle in degrees, clockwise from upright: 90 = face down with the head to the right,
   *  -90 = on the back with the head to the left. */
  lean: number;
  /** Head turn relative to the torso, degrees (default: the head stays fairly level). */
  headTilt?: number;
  /** [far, near] */
  arms: [Limb, Limb];
  /** [far, near] */
  legs: [Limb, Limb];
  /** Shoe angle per foot in degrees, clockwise (toe down). Default 0: flat. */
  feet?: [number, number];
  prop?: Prop;
}

/* Character measurements the poses need (kept in step with SideCharacter). */
export const GROUND = 280;
export const THIGH = 37;
export const SHIN = 36;
export const UPPER_ARM = 36;
export const FOREARM = 34;
/** Hip to shoulder joint, along the torso. */
export const HIP_TO_SHOULDER = 74;
/** Hip to the middle of the head, along the torso. */
export const HIP_TO_HEAD = 112;
/** Ankle height when the shoe is flat on the ground. */
export const ANKLE_Y = GROUND - 12;

const rad = (d: number) => (d * Math.PI) / 180;

/** Where the hip has to be for the shoulder to be at `shoulder` with the torso at `lean`. */
export function hipFromShoulder(shoulder: Pt, lean: number): Pt {
  return { x: shoulder.x - HIP_TO_SHOULDER * Math.sin(rad(lean)), y: shoulder.y + HIP_TO_SHOULDER * Math.cos(rad(lean)) };
}

/** A point `d` along the torso from the hip. */
export function alongTorso(hip: Pt, lean: number, d: number): Pt {
  return { x: hip.x + d * Math.sin(rad(lean)), y: hip.y - d * Math.cos(rad(lean)) };
}
