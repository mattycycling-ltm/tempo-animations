import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../../lab/character/Character';
import type { Look } from '../../lab/character/look';
import { WORKOUTS } from '../../lab/workouts';

/**
 * The person's own character (made in the Character lab) inside the Step 2
 * demo. Its beat comes from the player's frame, exactly like the stick
 * figures, so the lit count, the beep and the movement stay together.
 */
export function MyCharacterFigure({ look, exercise, bpm }: { look: Look; exercise: string; bpm: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const workout = WORKOUTS.find((w) => w.id === exercise) ?? WORKOUTS[0];
  const phase = frame / (fps * (60 / bpm)); // beats since the start; a beat lands on each whole number
  return (
    <Character look={look} pose={workout.pose(phase)} className="my-character" />
  );
}
