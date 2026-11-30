// ─── Shared type definitions ──────────────────────────────────────────────────
// Single source of truth for workout types and configuration.
// Import from here instead of re-declaring locally.

export type WorkoutType =
  | 'pushups'
  | 'pullups'
  | 'abs'
  | 'dips'
  | 'burpees'
  | 'running'
  | 'walking'
  | 'jumprope'
  | 'squats';

export type BurpeeVariant = 'SIMPLE' | 'MODERATE' | 'FULL';

export type Intensity = 'LOW' | 'MID' | 'HIGH';

export interface WorkoutConfig {
  id: WorkoutType;
  label: string;
  defaultBpm: number;
  beatsPerRep: number;
}
