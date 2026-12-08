import { AbsoluteFill } from 'remotion';
import { Background } from '../../remotion-components/Background';
import { FigureThemeContext, type FigureTheme } from '../../remotion-components/figureConstants';
import { WalkingFigure } from '../../remotion-components/WalkingFigure';
import { RunningFigure } from '../../remotion-components/RunningFigure';
import { PushupFigure } from '../../remotion-components/PushupFigure';
import { PullupFigure } from '../../remotion-components/PullupFigure';
import { SitupFigure } from '../../remotion-components/SitupFigure';
import { DipsFigure } from '../../remotion-components/DipsFigure';
import { BurpeeFigure } from '../../remotion-components/BurpeeFigure';
import { SquatFigure } from '../../remotion-components/SquatFigure';
import { JumpropeFigure } from '../../remotion-components/JumpropeFigure';
import type { WorkoutType } from '../../types';
import type { Look } from '../../lab/character/look';
import { CHARACTER_WORKOUTS } from '../../lab/workouts';
import { MyCharacterFigure } from './MyCharacterFigure';
import { BRAND } from '../design/tokens';

/** Figures drawn in MyBeatSpeed magenta (YouTube renders keep their defaults). */
const MBS_FIGURE_THEME: FigureTheme = { accent: BRAND.accent, glow: BRAND.accent };

export interface DemoProps {
  exercise: WorkoutType;
  bpm: number;
  /** Vertical offset of the figure inside the 1080×1080 canvas (from exercises.ts). */
  top: number;
  /** Zoom of the figure (from exercises.ts). */
  scale: number;
  /** Beats per rep for the chosen count (push-ups and dips can be 2 or 4). */
  beatsPerRep: number;
  /** Running only: steps on each beat (1 or 2). */
  stepsPerBeat?: number;
  /** The person's own character, shown instead of the stick figure for workouts it can do. */
  look?: Look | null;
}

function Figure({ exercise, bpm, top, beatsPerRep, stepsPerBeat }: Omit<DemoProps, 'scale'>) {
  const base = { startFrame: 0, bpm, top };
  const twoOrFour = beatsPerRep === 2 ? 2 : 4;
  switch (exercise) {
    case 'walking':  return <WalkingFigure {...base} />;
    case 'running':  return <RunningFigure {...base} stepsPerBeat={stepsPerBeat === 2 ? 2 : 1} showSteps />;
    case 'pushups':  return <PushupFigure {...base} beatsPerRep={twoOrFour} />;
    case 'pullups':  return <PullupFigure {...base} />;
    case 'abs':      return <SitupFigure {...base} />;
    case 'dips':     return <DipsFigure {...base} beatsPerRep={twoOrFour} />;
    case 'burpees':  return <BurpeeFigure {...base} variant="FULL" />;
    case 'jumprope': return <JumpropeFigure {...base} />;
    case 'squats':   return <SquatFigure {...base} />;
  }
}

/** Clean figure-only composition for the guide: no on-screen text, brand colors. */
export function DemoComposition({ exercise, bpm, top, scale, beatsPerRep, stepsPerBeat, look }: DemoProps) {
  const mine = look && CHARACTER_WORKOUTS.includes(exercise);
  return (
    <FigureThemeContext.Provider value={MBS_FIGURE_THEME}>
      <AbsoluteFill style={{ backgroundColor: BRAND.surface }}>
        <Background />
        {mine ? (
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ height: '88%', aspectRatio: '220 / 300' }}>
              <MyCharacterFigure look={look} exercise={exercise} bpm={bpm} beatsPerRep={beatsPerRep} stepsPerBeat={stepsPerBeat} />
            </div>
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
            <Figure exercise={exercise} bpm={bpm} top={top} beatsPerRep={beatsPerRep} stepsPerBeat={stepsPerBeat} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </FigureThemeContext.Provider>
  );
}
