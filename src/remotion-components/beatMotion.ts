import { Easing } from "remotion";

type EasingFn = (t: number) => number;

/**
 * Movement that lands on the beat count.
 *
 * A rep is split into beats; `stops` holds the position at each beat (so it
 * has beats + 1 values, first and last usually the same). On every beat the
 * figure moves from one stop to the next: the move starts right on the beat
 * (when the count lights up and the beep sounds), takes `moveShare` of the
 * beat, then holds until the next beat. That way each "Down" / "Up" is a
 * clear move that starts with its count, instead of one slow glide across
 * the whole rep.
 *
 * @param progress  0–1 through the rep
 * @param stops     position at each beat boundary (beats + 1 values)
 * @param easings   easing per beat (one function for all, or one per beat)
 * @param moveShare share of each beat spent moving (the rest is a short hold)
 */
export function onBeatMotion(
  progress: number,
  stops: number[],
  easings: EasingFn | EasingFn[] = Easing.out(Easing.cubic),
  moveShare = 0.7,
): number {
  const beats = stops.length - 1;
  const p = Math.min(Math.max(progress, 0), 0.999999) * beats;
  const b = Math.floor(p);
  const t = Math.min(1, (p - b) / moveShare);
  const ease = Array.isArray(easings) ? easings[b] : easings;
  return stops[b] + (stops[b + 1] - stops[b]) * ease(t);
}

/**
 * One smooth glide between stops, with no pause on the way.
 *
 * Used for the 4-counts ("1-2 down, 3-4 up"): `stops` holds the position at
 * each turn (e.g. [top, bottom, top]) and each leg takes an equal share of the
 * rep, so it sets off on counts 1 and 3. With `moveShare` below 1 the glide
 * arrives a little early and rests at the end of its leg: at 0.875 it reaches
 * the bottom while count 2 is still lit and is fully back up while count 4 is
 * lit. It never stops halfway.
 *
 * @param progress  0–1 through the rep
 * @param stops     position at each turn (legs + 1 values)
 * @param moveShare share of each leg spent moving (the rest is a short rest);
 *                  one value for all legs, or one per leg
 */
export function glideMotion(progress: number, stops: number[], moveShare: number | number[] = 1): number {
  const legs = stops.length - 1;
  const p = Math.min(Math.max(progress, 0), 0.999999) * legs;
  const i = Math.floor(p);
  const share = Array.isArray(moveShare) ? moveShare[i] : moveShare;
  const t = Math.min(1, (p - i) / share);
  return stops[i] + (stops[i + 1] - stops[i]) * glideEase(t);
}

/**
 * Mostly steady speed with softly rounded turns. A full ease-in-out (sine)
 * barely moves for the first part of a count and then rushes, so the figure
 * looks like it can't keep up with the beat. Mixing in a steady (linear)
 * part makes it move off promptly as the count lights, while the turns at
 * the floor and the top stay smooth.
 */
function glideEase(t: number): number {
  return 0.65 * t + 0.35 * Easing.inOut(Easing.sin)(t);
}
