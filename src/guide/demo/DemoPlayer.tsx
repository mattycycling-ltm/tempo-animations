import { useMemo, type Ref } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import type { GuideExercise } from '../exercises';
import type { Look } from '../../lab/character/look';
import { DemoComposition } from './DemoComposition';
import { DEMO_FPS, DEMO_SIZE } from './constants';

/**
 * The Remotion player for the Step 2 workout demo. Loaded lazily (it carries
 * all of Remotion), so the rest of the page appears straight away.
 * Playback is controlled from Step2Move through `playerRef`.
 */
export default function DemoPlayer({
  playerRef,
  exercise,
  bpm,
  beatsPerRep,
  stepsPerBeat,
  look,
  durationInFrames,
}: {
  playerRef: Ref<PlayerRef>;
  exercise: GuideExercise;
  bpm: number;
  beatsPerRep: number;
  stepsPerBeat?: number;
  /** The person's own character (null = stick figure). */
  look?: Look | null;
  durationInFrames: number;
}) {
  const inputProps = useMemo(
    () => ({ exercise: exercise.id, bpm, top: exercise.frame.top, scale: exercise.frame.scale, beatsPerRep, stepsPerBeat, look }),
    [exercise, bpm, beatsPerRep, stepsPerBeat, look],
  );

  return (
    <Player
      ref={playerRef}
      component={DemoComposition}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      compositionWidth={DEMO_SIZE}
      compositionHeight={DEMO_SIZE}
      fps={DEMO_FPS}
      loop
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
      style={{ width: '100%', aspectRatio: '1 / 1' }}
    />
  );
}
