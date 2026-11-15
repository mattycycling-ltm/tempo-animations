import { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  Footprints,
  Activity,
  Dumbbell,
  Wind,
  RefreshCw,
  ChevronsDown,
  ChevronsUp,
  Zap,
  Minus,
  Plus,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMetronome } from '../useMetronome';
import type { WorkoutType } from '../types';
import { DemoComposition, DEMO_FPS, DEMO_SIZE } from './DemoComposition';
import { GUIDE_EXERCISES, BPM_STEP, paceWord, type GuideExercise } from './exercises';

const ICONS: Record<WorkoutType, React.ReactElement> = {
  walking:  <Footprints aria-hidden />,
  abs:      <Activity aria-hidden />,
  pushups:  <Dumbbell aria-hidden />,
  running:  <Wind aria-hidden />,
  jumprope: <RefreshCw aria-hidden />,
  dips:     <ChevronsDown aria-hidden />,
  pullups:  <ChevronsUp aria-hidden />,
  burpees:  <Zap aria-hidden />,
};

function loopFrames(ex: GuideExercise, bpm: number) {
  const framesPerBeat = DEMO_FPS * (60 / bpm);
  const loopBeats = Math.max(ex.beatWords.length, ex.beatsPerRep, 4);
  return { framesPerBeat, durationInFrames: Math.round(framesPerBeat * loopBeats * 2) };
}

/** Remounted whenever the exercise or tempo changes, so clicks restart in step with the animation. */
function BeatSound(props: { bpm: number; count: number; enabled: boolean; playerRef: React.RefObject<PlayerRef | null> }) {
  useMetronome({ bpm: props.bpm, enabled: props.enabled, beatsPerRep: props.count, playerRef: props.playerRef, fps: DEMO_FPS });
  return null;
}

export default function ExerciseDemo() {
  const [exerciseId, setExerciseId] = useState<WorkoutType>('walking');
  const [bpmById, setBpmById] = useState<Record<string, number>>(() =>
    Object.fromEntries(GUIDE_EXERCISES.map((e) => [e.id, e.defaultBpm])),
  );
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [beat, setBeat] = useState(0);
  const playerRef = useRef<PlayerRef>(null);

  const ex = GUIDE_EXERCISES.find((e) => e.id === exerciseId)!;
  const bpm = bpmById[exerciseId];
  const count = ex.beatWords.length;
  const { framesPerBeat, durationInFrames } = loopFrames(ex, bpm);
  const playerKey = `${exerciseId}-${bpm}`;

  // Light up the beat that is happening in the animation right now.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    setBeat(0);
    const onFrame = (e: { detail: { frame: number } }) => {
      setBeat(Math.floor(e.detail.frame / framesPerBeat) % count);
    };
    player.addEventListener('frameupdate', onFrame);
    return () => player.removeEventListener('frameupdate', onFrame);
  }, [playerKey, framesPerBeat, count]);

  const changeBpm = (delta: number) =>
    setBpmById((prev) => ({
      ...prev,
      [exerciseId]: Math.min(ex.maxBpm, Math.max(ex.minBpm, prev[exerciseId] + delta)),
    }));

  const togglePlaying = () => {
    if (playing) playerRef.current?.pause();
    else playerRef.current?.play();
    setPlaying(!playing);
  };

  return (
    <div className="demo">
      <p className="demo-sublabel" id="picker-label">Choose a workout:</p>
      <div className="picker" role="radiogroup" aria-labelledby="picker-label">
        {GUIDE_EXERCISES.map((e) => (
          <button
            key={e.id}
            type="button"
            role="radio"
            aria-checked={e.id === exerciseId}
            className={`picker-btn ${e.id === exerciseId ? 'is-active' : ''}`}
            onClick={() => setExerciseId(e.id)}
          >
            <span className="picker-icon">{ICONS[e.id]}</span>
            {e.name}
          </button>
        ))}
      </div>

      <div className="demo-card">
        <div className="demo-head">
          <h3 className="demo-title">{ex.name}</h3>
          <p className="demo-howto">{ex.howTo}</p>
        </div>

        <div className="demo-stage">
          <Player
            key={playerKey}
            ref={playerRef}
            component={DemoComposition}
            inputProps={{ exercise: ex.id, bpm, top: ex.frame.top, scale: ex.frame.scale }}
            durationInFrames={durationInFrames}
            compositionWidth={DEMO_SIZE}
            compositionHeight={DEMO_SIZE}
            fps={DEMO_FPS}
            autoPlay={playing}
            loop
            clickToPlay={false}
            acknowledgeRemotionLicense
            style={{ width: '100%', aspectRatio: '1 / 1' }}
          />
        </div>

        <ol
          className={`beats ${count > 4 ? 'beats-8' : ''} ${count < 4 ? 'beats-2' : ''}`}
          aria-label={`The count: ${ex.beatWords.join(', ')}`}
        >
          {ex.beatWords.map((word, i) => (
            <li key={i} className={`beat ${i === beat ? 'is-on' : ''}`} aria-hidden>
              <span className="beat-num">{i + 1}</span>
              <span className="beat-word">{word}</span>
            </li>
          ))}
        </ol>

        <div className="speed" role="group" aria-label="Speed">
          <button
            type="button"
            className="speed-btn"
            onClick={() => changeBpm(-BPM_STEP)}
            disabled={bpm <= ex.minBpm}
          >
            <Minus aria-hidden /> Slower
          </button>
          <div className="speed-readout" aria-live="polite">
            <span className="speed-num">{bpm}</span>
            <span className="speed-unit">beats per minute</span>
            <span className="speed-word">{paceWord(bpm)}</span>
          </div>
          <button
            type="button"
            className="speed-btn"
            onClick={() => changeBpm(BPM_STEP)}
            disabled={bpm >= ex.maxBpm}
          >
            Faster <Plus aria-hidden />
          </button>
        </div>

        <div className="demo-actions">
          <button
            type="button"
            className={`action-btn ${soundOn ? 'is-active' : ''}`}
            aria-pressed={soundOn}
            onClick={() => setSoundOn(!soundOn)}
          >
            {soundOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
            {soundOn ? 'Beat sound on' : 'Turn on beat sound'}
          </button>
          <button type="button" className="action-btn" onClick={togglePlaying}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>

        <BeatSound key={playerKey} bpm={bpm} count={count} enabled={soundOn && playing} playerRef={playerRef} />
      </div>
    </div>
  );
}
