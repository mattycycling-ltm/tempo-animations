import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { WorkoutType } from '../types';
import { DemoComposition, DEMO_FPS, DEMO_SIZE } from './DemoComposition';
import { GUIDE_EXERCISES, BPM_STEP, paceWord, type GuideExercise } from './exercises';
import { playTick, usePageVisible, useSoundOwner } from './beatAudio';
import { scrollToEl, useInView } from './useBeatClock';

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

function timing(ex: GuideExercise, bpm: number) {
  const framesPerBeat = DEMO_FPS * (60 / bpm);
  const loopBeats = Math.max(ex.beatWords.length, ex.beatsPerRep, 4) * 2;
  return { framesPerBeat, durationInFrames: Math.round(framesPerBeat * loopBeats), count: ex.beatWords.length };
}

export default function ExerciseDemo() {
  const [exerciseId, setExerciseId] = useState<WorkoutType>('walking');
  const [bpmById, setBpmById] = useState<Record<string, number>>(() =>
    Object.fromEntries(GUIDE_EXERCISES.map((e) => [e.id, e.defaultBpm])),
  );
  const [userPaused, setUserPaused] = useState(false);
  const [soundOn, setSoundOn] = useSoundOwner('demo');
  const [beat, setBeat] = useState(0);

  const playerRef = useRef<PlayerRef>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const pageVisible = usePageVisible();
  const active = inView && pageVisible && !userPaused;

  const index = GUIDE_EXERCISES.findIndex((e) => e.id === exerciseId);
  const ex = GUIDE_EXERCISES[index];
  const bpm = bpmById[exerciseId];
  const t = timing(ex, bpm);
  const inputProps = useMemo(
    () => ({ exercise: ex.id, bpm, top: ex.frame.top, scale: ex.frame.scale }),
    [ex, bpm],
  );

  // Latest timing/sound for the frame listener, without re-subscribing.
  const timingRef = useRef(t);
  const soundRef = useRef(soundOn);
  const lastBeatRef = useRef(-1);
  const cancelTickRef = useRef<() => void>(() => {});
  const pendingSeekRef = useRef<number | null>(null);

  /** Queue the click for the next beat boundary, measured from `frame`. */
  const armTick = (frame: number) => {
    cancelTickRef.current();
    if (!soundRef.current || !playerRef.current?.isPlaying()) return;
    const { framesPerBeat, durationInFrames, count } = timingRef.current;
    const nextBeat = Math.floor(frame / framesPerBeat) + 1;
    let nextFrame = nextBeat * framesPerBeat;
    let nextIndex = nextBeat % count;
    if (nextFrame >= durationInFrames) {
      nextFrame = durationInFrames; // loop restarts on beat 1
      nextIndex = 0;
    }
    cancelTickRef.current = playTick(nextIndex === 0, (nextFrame - frame) / DEMO_FPS);
  };
  const armTickRef = useRef(armTick);

  useLayoutEffect(() => {
    timingRef.current = t;
    armTickRef.current = armTick;
    // A speed change keeps the figure exactly where it was in its move.
    const seek = pendingSeekRef.current;
    if (seek !== null && playerRef.current) {
      pendingSeekRef.current = null;
      playerRef.current.seekTo(seek);
      armTick(seek);
    }
  });

  // Light up the beat on screen and keep the click locked to the picture.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    lastBeatRef.current = -1;
    const onFrame = (e: { detail: { frame: number } }) => {
      const { framesPerBeat, count } = timingRef.current;
      const b = Math.floor(e.detail.frame / framesPerBeat);
      if (b === lastBeatRef.current) return;
      lastBeatRef.current = b;
      setBeat(b % count);
      armTickRef.current(e.detail.frame);
    };
    const onPause = () => cancelTickRef.current();
    const onPlay = () => armTickRef.current(player.getCurrentFrame());
    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('pause', onPause);
    player.addEventListener('play', onPlay);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('play', onPlay);
      cancelTickRef.current();
    };
  }, [exerciseId]);

  // Play only while someone can see it (saves battery, keeps the phone cool).
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (active) player.play();
    else player.pause();
  }, [active, exerciseId]);

  useEffect(() => {
    soundRef.current = soundOn;
    const player = playerRef.current;
    if (soundOn && player?.isPlaying()) armTickRef.current(player.getCurrentFrame());
    else cancelTickRef.current();
  }, [soundOn]);

  const selectExercise = (id: WorkoutType, { reveal }: { reveal: boolean }) => {
    if (id === exerciseId) return;
    cancelTickRef.current();
    setExerciseId(id);
    setBeat(0);
    if (reveal) {
      const card = cardRef.current;
      const top = card?.getBoundingClientRect().top ?? 0;
      if (card && (top < 0 || top > window.innerHeight * 0.35)) {
        scrollToEl(card);
      }
    }
  };

  const step = (dir: 1 | -1) => {
    const next = GUIDE_EXERCISES[(index + dir + GUIDE_EXERCISES.length) % GUIDE_EXERCISES.length];
    selectExercise(next.id, { reveal: false });
  };

  const changeBpm = (delta: number) => {
    const nextBpm = Math.min(ex.maxBpm, Math.max(ex.minBpm, bpm + delta));
    if (nextBpm === bpm) return;
    const player = playerRef.current;
    if (player) {
      const next = timing(ex, nextBpm);
      const phase = player.getCurrentFrame() / t.framesPerBeat;
      pendingSeekRef.current = Math.round(phase * next.framesPerBeat) % next.durationInFrames;
    }
    setBpmById((prev) => ({ ...prev, [exerciseId]: nextBpm }));
  };

  const onPickerKey = (e: React.KeyboardEvent) => {
    const keys: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const dir = keys[e.key];
    if (!dir) return;
    e.preventDefault();
    const next = GUIDE_EXERCISES[(index + dir + GUIDE_EXERCISES.length) % GUIDE_EXERCISES.length];
    selectExercise(next.id, { reveal: false });
    pickerRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus();
  };

  const prev = GUIDE_EXERCISES[(index - 1 + GUIDE_EXERCISES.length) % GUIDE_EXERCISES.length];
  const next = GUIDE_EXERCISES[(index + 1) % GUIDE_EXERCISES.length];

  return (
    <div className="demo">
      <p className="demo-sublabel" id="picker-label">Choose a workout:</p>
      <div
        ref={pickerRef}
        className="picker"
        role="radiogroup"
        aria-labelledby="picker-label"
        onKeyDown={onPickerKey}
      >
        {GUIDE_EXERCISES.map((e) => (
          <button
            key={e.id}
            data-id={e.id}
            type="button"
            role="radio"
            aria-checked={e.id === exerciseId}
            tabIndex={e.id === exerciseId ? 0 : -1}
            className={`picker-btn ${e.id === exerciseId ? 'is-active' : ''}`}
            onClick={() => selectExercise(e.id, { reveal: true })}
          >
            <span className="picker-icon">{ICONS[e.id]}</span>
            {e.name}
          </button>
        ))}
      </div>

      <div className="demo-card" ref={cardRef}>
        <div className="demo-head">
          <button type="button" className="nav-btn" onClick={() => step(-1)} aria-label={`Previous workout: ${prev.name}`}>
            <ChevronLeft aria-hidden />
          </button>
          <div className="demo-head-text" aria-live="polite">
            <p className="demo-counter">Workout {index + 1} of {GUIDE_EXERCISES.length}</p>
            <h3 className="demo-title">{ex.name}</h3>
          </div>
          <button type="button" className="nav-btn" onClick={() => step(1)} aria-label={`Next workout: ${next.name}`}>
            <ChevronRight aria-hidden />
          </button>
        </div>
        <p className="demo-howto">{ex.howTo}</p>

        <div className="demo-stage">
          <div key={exerciseId} className="stage-fade">
            <Player
              ref={playerRef}
              component={DemoComposition}
              inputProps={inputProps}
              durationInFrames={t.durationInFrames}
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
          </div>
          {userPaused && (
            <button type="button" className="stage-paused" onClick={() => setUserPaused(false)}>
              <span className="stage-paused-icon" aria-hidden><Play fill="currentColor" strokeWidth={0} /></span>
              Paused. Tap to play
            </button>
          )}
        </div>

        <ol
          className={`beats ${t.count > 4 ? 'beats-8' : ''} ${t.count < 4 ? 'beats-2' : ''}`}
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
            <span key={bpm} className="speed-num">{bpm}</span>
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
          <button type="button" className="action-btn" onClick={() => setUserPaused(!userPaused)}>
            {userPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
            {userPaused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </div>
  );
}
