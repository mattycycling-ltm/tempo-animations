/* Jump rope, one jump per beat. `p` is 0–1 through the beat: the feet land
   on the beat (p = 0), push off, are highest at p = 0.5 while the rope
   passes under them, and land again on the next beat. */

import type { Rig } from './rig';

export interface Pose {
  /** How high the feet are off the ground, in drawing units. */
  lift: number;
  /** Knee bend, 0 (straight) to 1. */
  bend: number;
  /** Jump rope only: where the rope is in its turn, 0–1: 0 = overhead, 0.5 = under the feet. */
  rope?: number;
  /** Squats only: how deep, 0 (standing) to 1 (bottom). Arms reach forward as it deepens. */
  squat?: number;
  /** Ponytail / long hair swing in degrees (lags the bounce). */
  hairSwing: number;
  /** Landing flash on the ground, 0–1, brightest right on the beat. */
  flash: number;
  /** A full-body pose (push-ups, sit-ups, dips, pull-ups, walking, running): always drawn from the side. */
  rig?: Rig;
}

const AIR_START = 0.12;
const AIR_END = 0.88;
const HEIGHT = 16;

export function jumpRopePose(p: number): Pose {
  const air = p > AIR_START && p < AIR_END;
  const t = air ? (p - AIR_START) / (AIR_END - AIR_START) : 0; // 0–1 through the jump
  const lift = air ? HEIGHT * Math.sin(Math.PI * t) : 0;
  // Knees soak up the landing, then straighten for the jump.
  const bend = 0.7 * Math.max(0, Math.cos(2 * Math.PI * p)) ** 2;
  // Hair trails the body a little behind the bounce: one smooth swing per beat.
  const hairSwing = 16 * Math.cos(2 * Math.PI * (p - 0.2));
  const flash = p < AIR_START ? 1 - p / AIR_START : p > 0.95 ? (p - 0.95) / 0.05 : 0;
  return { lift, bend, rope: p, hairSwing, flash };
}
