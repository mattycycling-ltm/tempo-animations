import type { Pose } from './jumpRope';

/* Squats, 4-count like the guide: 1-2 down, 3-4 up. `q` is 0–1 through the
   4-beat rep. One smooth glide down that reaches the bottom while count 2 is
   still lit, then one smooth glide up that is standing again during count 4.
   It never stops halfway. */

const MOVE_SHARE = 0.875; // share of each half spent moving; the rest is a short rest at the turn

/** Mostly steady speed with softly rounded turns (same feel as the guide's figures). */
const ease = (t: number) => 0.65 * t + 0.35 * (1 - Math.cos(Math.PI * t)) / 2;

export function squatPose(q: number, beatFrac: number): Pose {
  const half = q < 0.5 ? 0 : 1;
  const t = Math.min(1, ((q - half * 0.5) * 2) / MOVE_SHARE);
  const depth = half === 0 ? ease(t) : 1 - ease(t);
  return {
    lift: 0,
    bend: 0,
    squat: depth,
    hairSwing: 6 * Math.sin(2 * Math.PI * q),
    // The ground glows on every beat, as the count changes.
    flash: beatFrac < 0.12 ? 1 - beatFrac / 0.12 : 0,
  };
}
