import {
  Dumbbell,
  ChevronsUp,
  Activity,
  ChevronsDown,
  Zap,
  Wind,
  Footprints,
  RefreshCw,
} from 'lucide-react';
import type { WorkoutType } from '../types';

export const ICON_SIZE = 26;
export const ICON_STROKE = 1.75;

export const ExerciseIcons: Record<WorkoutType, React.ReactElement> = {
  pushups:  <Dumbbell    size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  pullups:  <ChevronsUp  size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  abs:      <Activity    size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  dips:     <ChevronsDown size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  burpees:  <Zap         size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  running:  <Wind        size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  walking:  <Footprints  size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
  jumprope: <RefreshCw   size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
};
