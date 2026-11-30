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
  /**
   * Running only: steps on each beat (2 for the 2-1 count). With 2, each
   * beat word is one step, counted 1, 2 on every beat: the cells light twice per beat,
   * the beat beeps on each 1 and a soft tick marks each 2.
   */
  stepsPerBeat?: 1 | 2;
  /** Speed range for this count, when it differs from the workout's own. */
  defaultBpm?: number;
  minBpm?: number;
  maxBpm?: number;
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
// Ranges and wording are from the client's revisions (TTTB Revisions 1 and 2, Nov 2026).
// Burpees are left out for now (Revisions 2); BurpeeFigure is kept.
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
    counts: [
      { label: '1-1 count', howTo: 'One step per beat.', beatWords: ['Step', 'Step', 'Step', 'Step'], beatsPerRep: 1, defaultBpm: 125, minBpm: 100, maxBpm: 150 },
      { label: '2-1 count', howTo: 'Two quick steps on every beat. Count 1, 2 on each beat.', beatWords: ['1', '2', '1', '2', '1', '2', '1', '2'], beatsPerRep: 1, stepsPerBeat: 2, defaultBpm: 85, minBpm: 70, maxBpm: 100 },
    ],
    defaultBpm: 125,
    minBpm: 100,
    maxBpm: 150,
    frame: { top: 54, scale: 1.15 },
  },
  {
    id: 'jumprope',
    name: 'Jump Rope',
    continuous: true,
    counts: [{ label: '1-count', howTo: 'One small jump on every beat. Straight legs, no buckling.', beatWords: ['Jump', 'Jump', 'Jump', 'Jump'], beatsPerRep: 1 }],
    defaultBpm: 100,
    minBpm: 70,
    maxBpm: 150,
    frame: { top: 125, scale: 1.05 },
  },
  {
    id: 'dips',
    name: 'Dips',
    counts: [
      { label: '2-count', howTo: 'Down on one beat, up on one beat.', beatWords: ['Down', 'Up'], beatsPerRep: 2 },
      { label: '4-count', howTo: 'Down for two beats, then up for two beats.', beatWords: ['Down', 'Down', 'Up', 'Up'], beatsPerRep: 4 },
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
    id: 'squats',
    name: 'Squats',
    counts: [{ label: '4-count', howTo: 'Down for two beats, then up for two beats.', beatWords: ['Down', 'Down', 'Up', 'Up'], beatsPerRep: 4 }],
    defaultBpm: 80,
    minBpm: 70,
    maxBpm: 100,
    frame: { top: 54, scale: 1.15 },
  },
];

export const BPM_STEP = 5;

/** The speed range for one count of a workout (a count can have its own). */
export function bpmRange(ex: GuideExercise, opt: CountOption) {
  return {
    defaultBpm: opt.defaultBpm ?? ex.defaultBpm,
    minBpm: opt.minBpm ?? ex.minBpm,
    maxBpm: opt.maxBpm ?? ex.maxBpm,
  };
}
