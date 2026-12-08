import type { Pose } from './jumpRope';
import { ANKLE_Y, alongTorso, hipFromShoulder, type Pt, type Rig } from './rig';

/* The other guide workouts for the character: walking, running, push-ups,
   sit-ups, dips and pull-ups. Each one follows the same beat timing as its
   stick figure in the guide (src/remotion-components/*Figure.tsx), so the lit
   count, the beep and the move stay together whichever figure is shown.

   `phase` is beats since the start (a beat lands on each whole number). */

const frac = (n: number) => n - Math.floor(n);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Easings (the same curves the stick figures use)
const inOutSin = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const inOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
/** Mostly steady speed with softly rounded turns. */
const glideEase = (t: number) => 0.65 * t + 0.35 * inOutSin(t);

/** Piecewise curve through keyframes, eased within each piece. */
function keys(p: number, at: number[], values: number[], ease = inOutSin): number {
  for (let i = 0; i < at.length - 1; i++) {
    if (p <= at[i + 1]) return lerp(values[i], values[i + 1], ease((p - at[i]) / (at[i + 1] - at[i])));
  }
  return values[values.length - 1];
}

/** One smooth glide between stops, never stopping halfway (4-counts). */
function glide(progress: number, stops: number[], moveShare: number | number[] = 1): number {
  const legs = stops.length - 1;
  const p = clamp(progress, 0, 0.999999) * legs;
  const i = Math.floor(p);
  const share = Array.isArray(moveShare) ? moveShare[i] : moveShare;
  const t = Math.min(1, (p - i) / share);
  return lerp(stops[i], stops[i + 1], glideEase(t));
}

/** One move per beat that starts right on the beat, then a short hold (2-counts). */
function onBeat(progress: number, stops: number[], moveShare = 0.7): number {
  const beats = stops.length - 1;
  const p = clamp(progress, 0, 0.999999) * beats;
  const b = Math.floor(p);
  return lerp(stops[b], stops[b + 1], outCubic(Math.min(1, (p - b) / moveShare)));
}

/** The ground glows as each beat lands. */
const flashAt = (beatFrac: number) => (beatFrac < 0.12 ? 1 - beatFrac / 0.12 : 0);

/** Shoe angle that follows the shin: toes down when the foot trails, a little up on the heel strike. */
const footFromShin = (lower: number) => clamp(-lower * 0.6, -15, 70);

const pose = (rig: Rig, flash: number, hairSwing = 0): Pose => ({ lift: 0, bend: 0, hairSwing, flash, rig });

// ── Walking: one step on every beat (a stride is two beats) ──
export function walkingPose(phase: number): Pose {
  const progress = frac(phase / 2);
  const leg = (p: number): [number, number] => {
    const thigh = keys(p, [0, 0.25, 0.5, 0.75, 1], [22, 0, -18, -2, 22]);
    const knee = keys(p, [0, 0.25, 0.5, 0.75, 1], [5, 15, 5, 35, 5]);
    return [thigh, thigh - knee];
  };
  const arm = (p: number): [number, number] => {
    const upper = keys(p, [0, 0.5, 1], [-20, 20, -20]);
    return [upper, upper + 20];
  };
  const pA = progress; // near leg: lands on the beat
  const pB = frac(progress + 0.5);
  const bounce = keys(progress, [0, 0.25, 0.5, 0.75, 1], [0, -3, 0, -3, 0]);
  const near = leg(pA);
  const far = leg(pB);
  return pose(
    {
      hip: { x: 0, y: ANKLE_Y - 74.5 + bounce },
      lean: 3,
      arms: [{ angles: arm(pB) }, { angles: arm(pA) }],
      legs: [{ angles: far }, { angles: near }],
      feet: [footFromShin(far[1]), footFromShin(near[1])],
    },
    flashAt(frac(phase)),
    4 * Math.sin(2 * Math.PI * progress * 2),
  );
}

// ── Running: one step per beat, or two quick steps per beat (2-1 count) ──
export function runningPose(phase: number, stepsPerBeat = 1): Pose {
  const progress = frac((phase * stepsPerBeat) / 2);
  const leg = (p: number): [number, number] => {
    const thigh = keys(p, [0, 0.25, 0.5, 0.75, 1], [45, 15, -35, -5, 45]);
    const knee = keys(p, [0, 0.25, 0.5, 0.75, 1], [20, 40, 10, 95, 20]);
    return [thigh, thigh - knee];
  };
  const arm = (p: number): [number, number] => {
    const upper = keys(p, [0, 0.5, 1], [-35, 35, -35]);
    return [upper, upper + lerp(45, 95, (upper + 35) / 70)];
  };
  // Shifted so a foot is planted right on each count (as on the guide's figure).
  const pA = frac(progress + 0.6);
  const pB = frac(pA + 0.5);
  const bounce = keys(progress, [0, 0.25, 0.5, 0.75, 1], [0, -5, 0, -5, 0]);
  const near = leg(pA);
  const far = leg(pB);
  return pose(
    {
      hip: { x: -4, y: ANKLE_Y - 73 + bounce },
      lean: 8,
      arms: [{ angles: arm(pB) }, { angles: arm(pA) }],
      legs: [{ angles: far }, { angles: near }],
      feet: [footFromShin(far[1]), footFromShin(near[1])],
    },
    flashAt(frac(phase * stepsPerBeat)),
    8 * Math.sin(2 * Math.PI * progress * 2),
  );
}

// ── Push-ups: down, then up (4-count or 2-count), the body one straight line from the toes ──
const PUSHUP_TOES: Pt = { x: -93, y: 257 };
export function pushupPose(phase: number, beatsPerRep = 4): Pose {
  const progress = frac(phase / beatsPerRep);
  let lift = 1;
  if (progress < 0.4) lift = 1 - inOutQuad(progress / 0.4);
  else if (progress < 0.5) lift = 0;
  else if (progress < 0.9) lift = outCubic((progress - 0.5) / 0.4);
  const angle = lerp(11, 23, lift); // body above the floor, degrees
  const lean = 90 - angle;
  const hip = alongTorso(PUSHUP_TOES, lean, 73);
  const hand = { x: 41, y: 273 }; // palms on the mat
  return pose(
    {
      hip,
      lean,
      headTilt: -14,
      arms: [{ to: { x: hand.x - 3, y: hand.y } }, { to: hand }],
      legs: [{ to: { x: PUSHUP_TOES.x - 2, y: PUSHUP_TOES.y } }, { to: PUSHUP_TOES }],
      feet: [62, 62],
      prop: { kind: 'mat', x1: -106, x2: 70 },
    },
    flashAt(frac(phase)),
  );
}

// ── Sit-ups: 1-2 down to the floor, 3-4 back up ──
const SITUP_HIP: Pt = { x: 35, y: 266 }; // seat on the mat; lying back, the back rests on it
export function situpPose(phase: number): Pose {
  const progress = frac(phase / 4);
  const rotation = glide(progress, [30, -64, 30], [0.875, 0.75]);
  const headLag = keys(progress, [0, 0.25, 0.5, 0.75, 1], [0, 15, 0, -15, 0]);
  const flare = keys(progress, [0, 0.5, 1], [0, -6, 0]);
  const hip = SITUP_HIP;
  // Hands at the temples, in the body's own frame (they tilt with the torso).
  const hand = { x: hip.x + 14 + flare, y: hip.y - 102 };
  const ankle = { x: hip.x + 46, y: ANKLE_Y };
  return pose(
    {
      hip,
      lean: -24 + rotation,
      headTilt: 6 + headLag * 0.6,
      arms: [
        { to: { x: hand.x - 3, y: hand.y + 2 }, body: true, side: 1 },
        { to: hand, body: true, side: 1 },
      ],
      legs: [{ to: { x: ankle.x - 4, y: ankle.y } }, { to: ankle }],
      prop: { kind: 'mat', x1: -100, x2: 106 },
    },
    flashAt(frac(phase)),
  );
}

// ── Dips: straight arms at the top, down and up (2-count or 4-count) ──
export function dipsPose(phase: number, beatsPerRep = 2): Pose {
  const progress = frac(phase / beatsPerRep);
  const lift = beatsPerRep === 4 ? glide(progress, [1, 0, 1], 0.875) : onBeat(progress, [1, 0, 1]);
  const down = 1 - lift;
  const lean = 8 + 14 * down;
  // At the bottom the upper arms point back and the forearms stand upright on the rail.
  const shoulder = { x: 6 + 8 * down, y: 80 + 36 * down };
  const hip = hipFromShoulder(shoulder, lean);
  const hand = { x: -16, y: 146 };
  const ankle = { x: hip.x - 14, y: hip.y + 60 };
  return pose(
    {
      hip,
      lean,
      arms: [{ to: { x: hand.x - 3, y: hand.y } }, { to: hand }],
      legs: [{ to: { x: ankle.x - 3, y: ankle.y } }, { to: ankle }],
      feet: [45, 45],
      prop: { kind: 'rail', y: hand.y + 7, x1: -58, x2: 62 },
    },
    flashAt(frac(phase)),
  );
}

// ── Pull-ups: 1-2 up (chin over the bar), 3-4 down to a full hang ──
const BAR: Pt = { x: 8, y: 68 };
export function pullupPose(phase: number): Pose {
  const progress = frac(phase / 4);
  const pull = glide(progress, [0, 1, 0], 0.875);
  const lean = -10 * pull;
  const shoulder = { x: 3 - 12 * pull, y: BAR.y + 66 - 57 * pull };
  const hip = hipFromShoulder(shoulder, lean);
  const ankle = { x: hip.x - 28, y: hip.y + 46 };
  return pose(
    {
      hip,
      lean,
      // Elbows bend down and forward, in front of the body.
      arms: [{ to: { x: BAR.x - 3, y: BAR.y }, side: -1 }, { to: BAR, side: -1 }],
      legs: [{ to: { x: ankle.x - 3, y: ankle.y } }, { to: ankle }],
      feet: [50, 50],
      prop: { kind: 'bar', at: BAR },
    },
    flashAt(frac(phase)),
  );
}
