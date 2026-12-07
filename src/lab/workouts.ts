import { jumpRopePose, type Pose } from './character/jumpRope';
import { squatPose } from './character/squat';

/* The workouts the lab character can do. Squats match the guide's squats
   (4-count, Down Down Up Up, 70–100 BPM). */

export interface LabWorkout {
  id: 'jumprope' | 'squats';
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
  /** Pose at `phase` (beats since the start; 1.0 = one beat). */
  pose: (phase: number) => Pose;
  /** Pose for the thumbnails. */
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
];

/** Guide workouts the person's own character can do (the rest show the stick figure). */
export const CHARACTER_WORKOUTS: readonly string[] = WORKOUTS.map((w) => w.id);
