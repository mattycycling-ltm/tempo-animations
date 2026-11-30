import type { ReactElement } from 'react';
import { Footprints, Activity, Dumbbell, Wind, RefreshCw, ChevronsDown, ChevronsUp, Zap, ArrowDownUp } from 'lucide-react';
import type { WorkoutType } from '../types';

/** One icon per workout, shared by the Step 2 picker and the Step 3 starter list. */
export const WORKOUT_ICONS: Record<WorkoutType, ReactElement> = {
  walking:  <Footprints aria-hidden />,
  abs:      <Activity aria-hidden />,
  pushups:  <Dumbbell aria-hidden />,
  running:  <Wind aria-hidden />,
  jumprope: <RefreshCw aria-hidden />,
  dips:     <ChevronsDown aria-hidden />,
  pullups:  <ChevronsUp aria-hidden />,
  burpees:  <Zap aria-hidden />,
  squats:   <ArrowDownUp aria-hidden />,
};
