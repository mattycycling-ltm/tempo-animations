import type { WorkoutType } from '../types';

export interface GuideExercise {
  id: WorkoutType;
  name: string;
  /** One plain sentence: what happens on the beat. */
  howTo: string;
  /** A word for each beat in one count. Its length is the count shown on screen. */
  beatWords: string[];
  /** Beats the figure takes for one full rep (drives the animation). */
  beatsPerRep: number;
  defaultBpm: number;
  minBpm: number;
  maxBpm: number;
  /** Framing inside the 1080×1080 composition. */
  frame: { top: number; scale: number };
}

// Beat words follow the timing coded in each *Figure.tsx (e.g. PushupFigure:
// lowering over beats 1–2, pushing up over beats 3–4). Ranges match the
// previous Playground limits. Ordered gentlest first.
export const GUIDE_EXERCISES: GuideExercise[] = [
  {
    id: 'walking',
    name: 'Walking',
    howTo: 'Take one step on every beat.',
    beatWords: ['Step', 'Step', 'Step', 'Step'],
    beatsPerRep: 1,
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 98,
    frame: { top: 54, scale: 1.15 },
  },
  {
    id: 'abs',
    name: 'Sit-ups',
    howTo: 'Lower down for two beats, then come up for two beats.',
    beatWords: ['Down', 'Down', 'Up', 'Up'],
    beatsPerRep: 4,
    defaultBpm: 85,
    minBpm: 71,
    maxBpm: 103,
    frame: { top: -28, scale: 1.0 },
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    howTo: 'Lower down for two beats, then push up for two beats.',
    beatWords: ['Down', 'Down', 'Up', 'Up'],
    beatsPerRep: 4,
    defaultBpm: 100,
    minBpm: 70,
    maxBpm: 145,
    frame: { top: 180, scale: 0.965 },
  },
  {
    id: 'running',
    name: 'Running',
    howTo: 'Land one foot on every beat.',
    beatWords: ['Step', 'Step', 'Step', 'Step'],
    beatsPerRep: 1,
    defaultBpm: 130,
    minBpm: 70,
    maxBpm: 145,
    frame: { top: 54, scale: 1.15 },
  },
  {
    id: 'jumprope',
    name: 'Jump Rope',
    howTo: 'Make one small jump on every beat.',
    beatWords: ['Jump', 'Jump', 'Jump', 'Jump'],
    beatsPerRep: 1,
    defaultBpm: 100,
    minBpm: 70,
    maxBpm: 107,
    frame: { top: 125, scale: 1.05 },
  },
  {
    id: 'dips',
    name: 'Dips',
    howTo: 'Lower down on one beat, push up on the next.',
    beatWords: ['Down', 'Up'],
    beatsPerRep: 2,
    defaultBpm: 80,
    minBpm: 70,
    maxBpm: 145,
    frame: { top: 68, scale: 1.15 },
  },
  {
    id: 'pullups',
    name: 'Pull-ups',
    howTo: 'Pull up for two beats, then lower down for two beats.',
    beatWords: ['Up', 'Up', 'Down', 'Down'],
    beatsPerRep: 4,
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 145,
    frame: { top: 142, scale: 1.0 },
  },
  {
    id: 'burpees',
    name: 'Burpees',
    howTo: 'One move on each beat, eight beats for one burpee.',
    beatWords: ['Squat', 'Kick back', 'Plank', 'Down', 'Up', 'Feet in', 'Jump', 'Stand'],
    beatsPerRep: 8,
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 145,
    frame: { top: 54, scale: 1.15 },
  },
];

export const BPM_STEP = 5;

/**
 * A plain word for the tempo. Fixed bands (not per-exercise) so the words mean
 * the same thing everywhere, matching Step 3's 70 / 90 / 110 examples.
 */
export function paceWord(bpm: number): string {
  if (bpm < 80) return 'Slow';
  if (bpm <= 105) return 'Steady';
  return 'Fast';
}
