import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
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
import type { WorkoutType } from '../../types';
import { content } from '../content';
import { GUIDE_EXERCISES, BPM_STEP, paceWord, type GuideExercise } from '../exercises';
import { DEMO_FPS } from '../demo/constants';
import { playTick, useSoundOwner } from '../lib/audio';
import { scrollToEl, useInView, usePageVisible } from '../lib/hooks';
import { cx } from '../lib/cx';
import { BpmReadout, Button, Card, IconButton, IconCircle } from '../components/ui';
import './Step2Move.css';

// Remotion is big, so only the animation itself is loaded lazily. Everything
// around it (picker, count, buttons) shows immediately and keeps its size.
const DemoPlayer = lazy(() => import('../demo/DemoPlayer'));

const c = content.step2;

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

/** Frame maths for one exercise at one tempo. The loop is a whole number of counts. */
function timing(ex: GuideExercise, bpm: number) {
  const framesPerBeat = DEMO_FPS * (60 / bpm);
  const loopBeats = Math.max(ex.beatWords.length, ex.beatsPerRep, 4) * 2;
  return { framesPerBeat, durationInFrames: Math.round(framesPerBeat * loopBeats), count: ex.beatWords.length };
}

function wrap(i: number) {
  return (i + GUIDE_EXERCISES.length) % GUIDE_EXERCISES.length;
}

/**
 * Step 2: pick a workout, watch the figure move on the beat, see the count
 * light up, change the speed, and optionally hear the beat.
 *
 * Smoothness details:
 * - Changing speed keeps the figure exactly where it was in its move (no restart).
 * - The click sound is scheduled from the animation's own frames, so it can't drift.
 * - The animation pauses when off screen or when the app is in the background.
 */
export function Step2Move() {
  const [exerciseId, setExerciseId] = useState<WorkoutType>(GUIDE_EXERCISES[0].id);
  const [bpmById, setBpmById] = useState<Record<string, number>>(() =>
    Object.fromEntries(GUIDE_EXERCISES.map((e) => [e.id, e.defaultBpm])),
  );
  const [userPaused, setUserPaused] = useState(false);
  const [soundOn, setSoundOn] = useSoundOwner('step-2');
  const [beat, setBeat] = useState(0);
  // Remotion's player handle; set when the (lazy) player mounts.
  const [player, setPlayer] = useState<PlayerRef | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const pageVisible = usePageVisible();
  const active = inView && pageVisible && !userPaused;

  const index = GUIDE_EXERCISES.findIndex((e) => e.id === exerciseId);
  const ex = GUIDE_EXERCISES[index];
  const prev = GUIDE_EXERCISES[wrap(index - 1)];
  const next = GUIDE_EXERCISES[wrap(index + 1)];
  const bpm = bpmById[exerciseId];
  const t = timing(ex, bpm);
  const atMin = bpm <= ex.minBpm;
  const atMax = bpm >= ex.maxBpm;

  // Latest values for the player's event handlers, without re-subscribing.
  const timingRef = useRef(t);
  const soundRef = useRef(soundOn);
  const lastBeatRef = useRef(-1);
  const cancelTickRef = useRef<() => void>(() => {});
  const pendingSeekRef = useRef<number | null>(null);

  /** Queue the click for the next beat boundary after `frame`. */
  const armTick = useCallback((p: PlayerRef, frame: number) => {
    cancelTickRef.current();
    if (!soundRef.current || !p.isPlaying()) return;
    const { framesPerBeat, durationInFrames, count } = timingRef.current;
    const nextBeat = Math.floor(frame / framesPerBeat) + 1;
    let nextFrame = nextBeat * framesPerBeat;
    let nextIndex = nextBeat % count;
    if (nextFrame >= durationInFrames) {
      nextFrame = durationInFrames; // the loop restarts on beat 1
      nextIndex = 0;
    }
    cancelTickRef.current = playTick(nextIndex === 0, (nextFrame - frame) / DEMO_FPS);
  }, []);

  useLayoutEffect(() => {
    timingRef.current = t;
    // After a speed change, jump to the same point in the move at the new tempo.
    const seek = pendingSeekRef.current;
    if (seek !== null && player) {
      pendingSeekRef.current = null;
      player.seekTo(seek);
      armTick(player, seek);
    }
  });

  // Light up the beat on screen and keep the click locked to the picture.
  useEffect(() => {
    if (!player) return;
    lastBeatRef.current = -1;
    const onFrame = (e: { detail: { frame: number } }) => {
      const { framesPerBeat, count } = timingRef.current;
      const b = Math.floor(e.detail.frame / framesPerBeat);
      if (b === lastBeatRef.current) return;
      lastBeatRef.current = b;
      setBeat(b % count);
      armTick(player, e.detail.frame);
    };
    const onPause = () => cancelTickRef.current();
    const onPlay = () => armTick(player, player.getCurrentFrame());
    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('pause', onPause);
    player.addEventListener('play', onPlay);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('play', onPlay);
      cancelTickRef.current();
    };
  }, [player, armTick]);

  // Play only while someone can see it (saves battery, keeps the phone cool).
  useEffect(() => {
    if (!player) return;
    if (active) player.play();
    else player.pause();
  }, [player, active]);

  useEffect(() => {
    soundRef.current = soundOn;
    if (soundOn && player?.isPlaying()) armTick(player, player.getCurrentFrame());
    else cancelTickRef.current();
  }, [soundOn, player, armTick]);

  const selectExercise = (id: WorkoutType, { reveal }: { reveal: boolean }) => {
    if (id === exerciseId) return;
    cancelTickRef.current();
    setExerciseId(id);
    setBeat(0);
    if (reveal) {
      // Chosen from the grid: bring the demo into view if it's mostly off screen.
      const card = cardRef.current;
      const top = card?.getBoundingClientRect().top ?? 0;
      if (card && (top < 0 || top > window.innerHeight * 0.35)) scrollToEl(card);
    }
  };

  const changeBpm = (delta: number) => {
    const nextBpm = Math.min(ex.maxBpm, Math.max(ex.minBpm, bpm + delta));
    if (nextBpm === bpm) return;
    if (player) {
      const nextTiming = timing(ex, nextBpm);
      const phase = player.getCurrentFrame() / t.framesPerBeat;
      pendingSeekRef.current = Math.round(phase * nextTiming.framesPerBeat) % nextTiming.durationInFrames;
    }
    setBpmById((prevBpms) => ({ ...prevBpms, [exerciseId]: nextBpm }));
  };

  // Arrow keys move through the workouts (standard radio-group behaviour).
  const onPickerKey = (e: React.KeyboardEvent) => {
    const dir = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!dir) return;
    e.preventDefault();
    const target = GUIDE_EXERCISES[wrap(index + dir)];
    selectExercise(target.id, { reveal: false });
    pickerRef.current?.querySelector<HTMLButtonElement>(`[data-id="${target.id}"]`)?.focus();
  };

  const speedNote = atMin ? ` · ${c.slowest}` : atMax ? ` · ${c.fastest}` : '';

  return (
    <div className="workouts">
      <p className="workouts-label" id="workout-picker-label">
        {c.choose}
      </p>
      <div
        ref={pickerRef}
        className="workout-picker"
        role="radiogroup"
        aria-labelledby="workout-picker-label"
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
            className="tile workout-tile"
            onClick={() => selectExercise(e.id, { reveal: true })}
          >
            <span className="workout-tile-icon">{ICONS[e.id]}</span>
            <span className="workout-tile-name">{e.name}</span>
          </button>
        ))}
      </div>

      <Card flush ref={cardRef} className="demo-card">
        <div className="demo-head">
          <IconButton
            label={c.previous(prev.name)}
            icon={<ChevronLeft aria-hidden />}
            onClick={() => selectExercise(prev.id, { reveal: false })}
          />
          <div className="demo-head-text" aria-live="polite">
            <p className="demo-counter">{c.counter(index + 1, GUIDE_EXERCISES.length)}</p>
            <h3 className="demo-title">{ex.name}</h3>
          </div>
          <IconButton
            label={c.next(next.name)}
            icon={<ChevronRight aria-hidden />}
            onClick={() => selectExercise(next.id, { reveal: false })}
          />
        </div>
        <p className="demo-howto">{ex.howTo}</p>

        <div className="demo-stage">
          <Suspense fallback={<div className="demo-loading">{c.loading}</div>}>
            <div key={exerciseId} className="stage-fade" role="img" aria-label={c.stageLabel(ex.name)}>
              <DemoPlayer playerRef={setPlayer} exercise={ex} bpm={bpm} durationInFrames={t.durationInFrames} />
            </div>
          </Suspense>
          {userPaused && (
            // Tap-anywhere shortcut for touch. Keyboard users have the Play
            // button below, so this one stays out of the Tab order.
            <button type="button" tabIndex={-1} className="stage-paused" onClick={() => setUserPaused(false)}>
              <IconCircle size="xl" tone="solid" className="stage-paused-icon">
                <Play fill="currentColor" strokeWidth={0} />
              </IconCircle>
              {c.paused}
            </button>
          )}
        </div>

        {/* The lit-up count is visual only; screen readers get the words once. */}
        <p className="visually-hidden">{c.count(ex.beatWords)}</p>
        <ol className={cx('beats', `beats--${t.count}`)} aria-hidden>
          {ex.beatWords.map((word, i) => (
            <li key={i} className={cx('beat', i === beat && 'is-on')}>
              <span className="beat-num">{i + 1}</span>
              <span className="beat-word">{word}</span>
            </li>
          ))}
        </ol>

        <div className="speed" role="group" aria-label={c.speedGroup}>
          <BpmReadout
            className="speed-readout"
            aria-live="polite"
            bpm={bpm}
            unit={c.unit}
            word={paceWord(bpm) + speedNote}
          />
          <Button
            variant="secondary"
            className="speed-slower"
            icon={<Minus aria-hidden />}
            disabled={atMin}
            onClick={() => changeBpm(-BPM_STEP)}
          >
            {c.slower}
          </Button>
          <Button
            variant="secondary"
            className="speed-faster"
            iconEnd={<Plus aria-hidden />}
            disabled={atMax}
            onClick={() => changeBpm(BPM_STEP)}
          >
            {c.faster}
          </Button>
        </div>

        <div className="demo-actions">
          <Button
            variant="secondary"
            active={soundOn}
            icon={soundOn ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            onClick={() => setSoundOn(!soundOn)}
          >
            {soundOn ? c.turnSoundOff : c.turnSoundOn}
          </Button>
          <Button
            variant="secondary"
            icon={userPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
            onClick={() => setUserPaused(!userPaused)}
          >
            {userPaused ? c.play : c.pause}
          </Button>
        </div>
      </Card>
    </div>
  );
}
