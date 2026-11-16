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
import { JumpropeFigure } from '../../remotion-components/JumpropeFigure';
import type { WorkoutType } from '../../types';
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
}

function Figure({ exercise, bpm, top }: { exercise: WorkoutType; bpm: number; top: number }) {
  const base = { startFrame: 0, bpm, top };
  switch (exercise) {
    case 'walking':  return <WalkingFigure {...base} />;
    case 'running':  return <RunningFigure {...base} />;
    case 'pushups':  return <PushupFigure {...base} beatsPerRep={4} />;
    case 'pullups':  return <PullupFigure {...base} />;
    case 'abs':      return <SitupFigure {...base} />;
    case 'dips':     return <DipsFigure {...base} />;
    case 'burpees':  return <BurpeeFigure {...base} variant="FULL" />;
    case 'jumprope': return <JumpropeFigure {...base} />;
  }
}

/** Clean figure-only composition for the guide: no on-screen text, brand colors. */
export function DemoComposition({ exercise, bpm, top, scale }: DemoProps) {
  return (
    <FigureThemeContext.Provider value={MBS_FIGURE_THEME}>
      <AbsoluteFill style={{ backgroundColor: BRAND.surface }}>
        <Background />
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
          <Figure exercise={exercise} bpm={bpm} top={top} />
        </AbsoluteFill>
      </AbsoluteFill>
    </FigureThemeContext.Provider>
  );
}
