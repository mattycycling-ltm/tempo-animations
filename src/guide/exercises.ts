import type { WorkoutType } from '../types';

/** One way to count a workout, e.g. push-ups in 4 counts or in 2. */
export interface CountOption {
  /** Short label for the count picker, e.g. "4-count". */
  label: string;
  /** One plain sentence: what happens on the beat. */
  howTo: string;
  /** A word for each beat in one count. Its length is the count shown on screen. */
  beatWords: string[];
  /** Beats the figure takes for one full rep (drives the animation). */
  beatsPerRep: number;
}

export interface GuideExercise {
  id: WorkoutType;
  name: string;
  /**
   * The ways to count it. The first is the default; with more than one, a
   * picker shows under the workout's how-to line.
   */
  counts: CountOption[];
  /**
   * Continuous beat (walking, running, jump rope): every beat sounds the same
   * and the count shows words only, no numbers. Otherwise the last beat of
   * each count is sounded higher ("sound off on the 4").
   */
  continuous?: boolean;
  defaultBpm: number;
  minBpm: number;
  maxBpm: number;
  /** Framing inside the 1080×1080 composition. */
  frame: { top: number; scale: number };
}

// Beat words follow the timing coded in each *Figure.tsx (e.g. PushupFigure:
// lowering over the first half of the rep, pushing up over the second).
// Ranges are from the client's revisions (TTTB Revisions, Nov 2026).
// Ordered gentlest first.
export const GUIDE_EXERCISES: GuideExercise[] = [
  {
    id: 'walking',
    name: 'Walking',
    continuous: true,
    counts: [{ label: '1-count', howTo: 'Take one step on every beat.', beatWords: ['Step', 'Step', 'Step', 'Step'], beatsPerRep: 1 }],
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 105,
    frame: { top: 54, scale: 1.15 },
  },
  {
    id: 'abs',
    name: 'Sit-ups',
    counts: [
      { label: '4-count', howTo: 'Lower down for two beats, then come up for two beats.', beatWords: ['Down', 'Down', 'Up', 'Up'], beatsPerRep: 4 },
    ],
    defaultBpm: 85,
    minBpm: 70,
    maxBpm: 120,
    frame: { top: -28, scale: 1.0 },
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    counts: [
      { label: '4-count', howTo: 'Lower down for two beats, then push up for two beats.', beatWords: ['Down', 'Down', 'Up', 'Up'], beatsPerRep: 4 },
      { label: '2-count', howTo: 'Lower down on one beat, push up on the next.', beatWords: ['Down', 'Up'], beatsPerRep: 2 },
    ],
    defaultBpm: 100,
    minBpm: 70,
    maxBpm: 150,
    frame: { top: 180, scale: 0.965 },
  },
  {
    id: 'running',
    name: 'Running',
    continuous: true,
    counts: [{ label: '1-count', howTo: 'Land one foot on every beat.', beatWords: ['Step', 'Step', 'Step', 'Step'], beatsPerRep: 1 }],
    defaultBpm: 130,
    minBpm: 70,
    maxBpm: 150,
    frame: { top: 54, scale: 1.15 },
  },
  {
    id: 'jumprope',
    name: 'Jump Rope',
    continuous: true,
    counts: [{ label: '1-count', howTo: 'Make one small jump on every beat.', beatWords: ['Jump', 'Jump', 'Jump', 'Jump'], beatsPerRep: 1 }],
    defaultBpm: 100,
    minBpm: 70,
    maxBpm: 150,
    frame: { top: 125, scale: 1.05 },
  },
  {
    id: 'dips',
    name: 'Dips',
    counts: [
      { label: '2-count', howTo: 'Lower down on one beat, push up on the next.', beatWords: ['Down', 'Up'], beatsPerRep: 2 },
      { label: '4-count', howTo: 'Lower down for two beats, then push up for two beats.', beatWords: ['Down', 'Down', 'Up', 'Up'], beatsPerRep: 4 },
    ],
    defaultBpm: 80,
    minBpm: 70,
    maxBpm: 100,
    frame: { top: 68, scale: 1.15 },
  },
  {
    id: 'pullups',
    name: 'Pull-ups',
    counts: [
      { label: '4-count', howTo: 'Pull up for two beats, then lower down for two beats.', beatWords: ['Up', 'Up', 'Down', 'Down'], beatsPerRep: 4 },
    ],
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 115,
    frame: { top: 142, scale: 1.0 },
  },
  {
    id: 'burpees',
    name: 'Burpees',
    counts: [
      {
        label: '8-count',
        howTo: 'One move on each beat, eight beats for one burpee.',
        beatWords: ['Squat', 'Kick back', 'Plank', 'Down', 'Up', 'Feet in', 'Jump', 'Stand'],
        beatsPerRep: 8,
      },
    ],
    defaultBpm: 90,
    minBpm: 70,
    maxBpm: 110,
    frame: { top: 54, scale: 1.15 },
  },
];

export const BPM_STEP = 5;

/**
 * A plain word for the tempo. Fixed bands (not per-exercise) so the words mean
 * the same thing everywhere.
 */
export function paceWord(bpm: number): string {
  if (bpm < 80) return 'Slow';
  if (bpm <= 105) return 'Moderate';
  return 'Faster';
}
