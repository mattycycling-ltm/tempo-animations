import { jumpRopePose, type Pose } from './character/jumpRope';
import { squatPose } from './character/squat';
import { dipsPose, pullupPose, pushupPose, runningPose, situpPose, walkingPose } from './character/moves';

/* The workouts the character can do: every workout in the guide. Counts,
   speeds and timing match the guide's (src/guide/exercises.ts). */

/** How a workout is counted, where it can be counted more than one way (push-ups, dips, running). */
export interface CountChoice {
  /** Beats in one rep (push-ups and dips: 2 or 4). */
  beatsPerRep?: number;
  /** Running: steps on each beat (1 or 2). */
  stepsPerBeat?: number;
}

export interface LabWorkout {
  id: 'jumprope' | 'squats' | 'walking' | 'running' | 'pushups' | 'abs' | 'dips' | 'pullups';
  name: string;
  title: string;
  hint: string;
  /** Beats in one rep. */
  beatsPerRep: number;
  /** Words under the count, one per beat (none for a steady beat). */
  words?: string[];
  /** What the counter counts ("jumps", "squats"). */
  unit: string;
  /** Higher beep on the last beat of each rep (counted workouts). */
  accent: boolean;
  minBpm: number;
  maxBpm: number;
  defaultBpm: number;
  presets: { label: string; bpm: number }[];
  /** Pose at `phase` (beats since the start; 1.0 = one beat), for the chosen count. */
  pose: (phase: number, count?: CountChoice) => Pose;
  /** A still moment of the workout (reduced motion). */
  still: Pose;
}

const frac = (n: number) => n - Math.floor(n);

export const WORKOUTS: LabWorkout[] = [
  {
    id: 'jumprope',
    name: 'Jump rope',
    title: 'Jump to the beat',
    hint: 'Pick a speed. Each beat is one jump.',
    beatsPerRep: 1,
    unit: 'jumps',
    accent: false,
    minBpm: 40,
    maxBpm: 200,
    defaultBpm: 100,
    presets: [
      { label: 'Easy', bpm: 100 },
      { label: 'Steady', bpm: 120 },
      { label: 'Fast', bpm: 140 },
      { label: 'Sprint', bpm: 160 },
    ],
    pose: (phase) => jumpRopePose(frac(phase)),
    still: { ...jumpRopePose(0.3), rope: 0.97 },
  },
  {
    id: 'squats',
    name: 'Squats',
    title: 'Squat to the beat',
    hint: 'Down for two beats, then up for two beats.',
    beatsPerRep: 4,
    words: ['Down', 'Down', 'Up', 'Up'],
    unit: 'squats',
    accent: true,
    minBpm: 70,
    maxBpm: 100,
    defaultBpm: 80,
    presets: [
      { label: 'Easy', bpm: 70 },
      { label: 'Steady', bpm: 80 },
      { label: 'Brisk', bpm: 90 },
      { label: 'Fast', bpm: 100 },
    ],
    pose: (phase) => squatPose(frac(phase / 4), frac(phase)),
    still: squatPose(0.35, 0.5),
  },
  {
    id: 'walking',
    name: 'Walking',
    title: 'Walk to the beat',
    hint: 'Take one step on every beat.',
    beatsPerRep: 1,
    unit: 'steps',
    accent: false,
    minBpm: 70,
    maxBpm: 105,
    defaultBpm: 90,
    presets: [
      { label: 'Easy', bpm: 75 },
      { label: 'Steady', bpm: 90 },
      { label: 'Brisk', bpm: 100 },
      { label: 'Fast', bpm: 105 },
    ],
    pose: (phase) => walkingPose(phase),
    still: walkingPose(0.3),
  },
  {
    id: 'running',
    name: 'Running',
    title: 'Run to the beat',
    hint: 'One step on every beat.',
    beatsPerRep: 1,
    unit: 'steps',
    accent: false,
    minBpm: 100,
    maxBpm: 150,
    defaultBpm: 125,
    presets: [
      { label: 'Easy', bpm: 110 },
      { label: 'Steady', bpm: 125 },
      { label: 'Brisk', bpm: 140 },
      { label: 'Fast', bpm: 150 },
    ],
    pose: (phase, count) => runningPose(phase, count?.stepsPerBeat ?? 1),
    still: runningPose(0.25),
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    title: 'Push-ups to the beat',
    hint: 'Lower down for two beats, then push up for two beats.',
    beatsPerRep: 4,
    words: ['Down', 'Down', 'Up', 'Up'],
    unit: 'push-ups',
    accent: true,
    minBpm: 70,
    maxBpm: 150,
    defaultBpm: 100,
    presets: [
      { label: 'Easy', bpm: 80 },
      { label: 'Steady', bpm: 100 },
      { label: 'Brisk', bpm: 120 },
      { label: 'Fast', bpm: 140 },
    ],
    pose: (phase, count) => pushupPose(phase, count?.beatsPerRep ?? 4),
    still: pushupPose(0),
  },
  {
    id: 'abs',
    name: 'Sit-ups',
    title: 'Sit-ups to the beat',
    hint: 'Lower down for two beats, then come up for two beats.',
    beatsPerRep: 4,
    words: ['Down', 'Down', 'Up', 'Up'],
    unit: 'sit-ups',
    accent: true,
    minBpm: 70,
    maxBpm: 120,
    defaultBpm: 85,
    presets: [
      { label: 'Easy', bpm: 70 },
      { label: 'Steady', bpm: 85 },
      { label: 'Brisk', bpm: 100 },
      { label: 'Fast', bpm: 120 },
    ],
    pose: (phase) => situpPose(phase),
    still: situpPose(0),
  },
  {
    id: 'dips',
    name: 'Dips',
    title: 'Dips to the beat',
    hint: 'Down on one beat, up on one beat.',
    beatsPerRep: 2,
    words: ['Down', 'Up'],
    unit: 'dips',
    accent: true,
    minBpm: 70,
    maxBpm: 100,
    defaultBpm: 80,
    presets: [
      { label: 'Easy', bpm: 70 },
      { label: 'Steady', bpm: 80 },
      { label: 'Brisk', bpm: 90 },
      { label: 'Fast', bpm: 100 },
    ],
    pose: (phase, count) => dipsPose(phase, count?.beatsPerRep ?? 2),
    still: dipsPose(0),
  },
  {
    id: 'pullups',
    name: 'Pull-ups',
    title: 'Pull-ups to the beat',
    hint: 'Pull up for two beats, then lower down for two beats.',
    beatsPerRep: 4,
    words: ['Up', 'Up', 'Down', 'Down'],
    unit: 'pull-ups',
    accent: true,
    minBpm: 70,
    maxBpm: 115,
    defaultBpm: 90,
    presets: [
      { label: 'Easy', bpm: 70 },
      { label: 'Steady', bpm: 90 },
      { label: 'Brisk', bpm: 100 },
      { label: 'Fast', bpm: 115 },
    ],
    pose: (phase) => pullupPose(phase),
    still: pullupPose(0),
  },
];

/** Guide workouts the person's own character can do (all of them). */
export const CHARACTER_WORKOUTS: readonly string[] = WORKOUTS.map((w) => w.id);
