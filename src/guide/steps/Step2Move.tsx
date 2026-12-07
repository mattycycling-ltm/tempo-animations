import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
import { Minus, Plus, Pause, Play, Volume2, VolumeX, ChevronLeft, ChevronRight, Shirt } from 'lucide-react';
import type { WorkoutType } from '../../types';
import { content } from '../content';
import { GUIDE_EXERCISES, BPM_STEP, bpmRange, type CountOption, type GuideExercise } from '../exercises';
import { WORKOUT_ICONS } from '../workoutIcons';
import { DEMO_FPS } from '../demo/constants';
import { useSavedLook } from '../../lab/character/storage';
import { CHARACTER_WORKOUTS } from '../../lab/workouts';
import { playTick, useSoundOwner } from '../lib/audio';
import { scrollToEl, useInView, usePageVisible } from '../lib/hooks';
import { cx } from '../lib/cx';
import { BpmReadout, Button, Card, IconButton, IconCircle } from '../components/ui';
import './Step2Move.css';

// Remotion is big, so only the animation itself is loaded lazily. Everything
// around it (picker, count, buttons) shows immediately and keeps its size.
const DemoPlayer = lazy(() => import('../demo/DemoPlayer'));

const c = content.step2;


/** Frame maths for one count at one tempo. The loop is a whole number of counts. */
function timing(ex: GuideExercise, opt: CountOption, bpm: number) {
  const framesPerBeat = DEMO_FPS * (60 / bpm);
  const loopBeats = Math.max(opt.beatWords.length, opt.beatsPerRep, 4) * 2;
  return {
    framesPerBeat,
    durationInFrames: Math.round(framesPerBeat * loopBeats),
    count: opt.beatWords.length,
    // Sound off on the last beat of the count, except for a continuous beat.
    accent: !ex.continuous,
    // Sounds per beat: 2 adds a soft tick halfway (running 2-1's even steps).
    sub: opt.stepsPerBeat ?? 1,
  };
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
 * - The last beat of each count sounds higher ("sound off on the 4"), except
 *   for continuous workouts (walking, running, jump rope).
 * - The animation pauses when off screen or when the app is in the background.
 */
export function Step2Move() {
  const [exerciseId, setExerciseId] = useState<WorkoutType>(GUIDE_EXERCISES[0].id);
  // Chosen speed per workout and count ("running-1"); unset = the count's default.
  const [bpmByKey, setBpmByKey] = useState<Record<string, number>>({});
  // Which count is chosen per workout (index into its `counts`).
  const [countById, setCountById] = useState<Record<string, number>>({});
  const [userPaused, setUserPaused] = useState(false);
  const [soundOn, setSoundOn] = useSoundOwner('step-2');
  const [beat, setBeat] = useState(0);
  // 0 = first half of the beat, 1 = second half (the two steps of running's 2-1 count).
  const [half, setHalf] = useState(0);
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
  const countIndex = countById[exerciseId] ?? 0;
  const opt = ex.counts[countIndex];
  const range = bpmRange(ex, opt);
  const bpmKey = `${exerciseId}-${countIndex}`;
  // Their own character (from the Character lab), for the workouts it can do.
  const savedLook = useSavedLook();
  const [showMine, setShowMine] = useState(true);
  const canShowMine = CHARACTER_WORKOUTS.includes(exerciseId);
  const bpm = bpmByKey[bpmKey] ?? range.defaultBpm;
  const t = timing(ex, opt, bpm);
  const atMin = bpm <= range.minBpm;
  const atMax = bpm >= range.maxBpm;

  // The lit cell: one per beat, or one per step when there are two steps per
  // beat (running 2-1: odd numbers on the beat, even numbers halfway).
  const litCell = opt.stepsPerBeat === 2 ? (beat * 2 + half) % opt.beatWords.length : beat;

  // Latest values for the player's event handlers, without re-subscribing.
  const timingRef = useRef(t);
  const soundRef = useRef(soundOn);
  const lastBeatRef = useRef(-1);
  // Beeps queued on the audio clock that haven't been cancelled yet.
  const pendingTicksRef = useRef<Array<{ cancel: () => boolean; at: number }>>([]);
  // When the last queued beep plays (performance.now() ms), so none is queued twice.
  const lastQueuedAtRef = useRef(-Infinity);
  const pendingSeekRef = useRef<number | null>(null);

  /**
   * Silence every queued beep (pause, seek, sound off, workout change). A beep
   * that has already started (it can start up to ~0.2s before its beat, to
   * make up for speaker delay) is left to finish, and remembered, so queueing
   * again right after can't play that beat twice.
   */
  const cancelTicks = useCallback(() => {
    let stillPlaying = -Infinity;
    for (const tick of pendingTicksRef.current) {
      if (!tick.cancel()) stillPlaying = Math.max(stillPlaying, tick.at);
    }
    pendingTicksRef.current = [];
    lastQueuedAtRef.current = stillPlaying;
  }, []);

  /**
   * Keep the beeps for the next two beat boundaries after `frame` queued on
   * the audio clock. On a normal beat (`keep`), beeps already queued are left
   * alone, so a beep isn't cancelled just as the picture reaches its beat, and
   * a stutter in the picture (up to a beat long) can't drop a beat.
   */
  const armTick = useCallback((p: PlayerRef, frame: number, keep = false) => {
    if (!keep) cancelTicks();
    if (!soundRef.current || !p.isPlaying()) return;
    const { framesPerBeat, durationInFrames, count, accent, sub } = timingRef.current;
    // A "unit" is one sound: a beat, or half a beat when there's a soft in-between tick.
    const unit = framesPerBeat / sub;
    const loopUnits = Math.round(durationInFrames / unit); // a whole number of counts
    const now = performance.now();
    const first = Math.floor(frame / unit) + 1;
    for (let k = first; k < first + 2 * sub; k++) {
      // Past the end, the loop starts again on beat 1.
      const atFrame = k >= loopUnits ? durationInFrames + (k - loopUnits) * unit : k * unit;
      const delaySec = (atFrame - frame) / DEMO_FPS;
      const at = now + delaySec * 1000;
      if (at <= lastQueuedAtRef.current + (unit / DEMO_FPS) * 500) continue; // already queued
      lastQueuedAtRef.current = at;
      const soft = k % sub !== 0;
      const beatNo = Math.floor(k / sub);
      const cancel = playTick(!soft && accent && beatNo % count === count - 1, delaySec, soft);
      pendingTicksRef.current = [...pendingTicksRef.current.slice(-3), { cancel, at }];
    }
  }, [cancelTicks]);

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
      setHalf(Math.floor((2 * e.detail.frame) / framesPerBeat) % 2);
      const b = Math.floor(e.detail.frame / framesPerBeat);
      if (b === lastBeatRef.current) return;
      lastBeatRef.current = b;
      setBeat(b % count);
      armTick(player, e.detail.frame, true);
    };
    const onPause = () => cancelTicks();
    const onPlay = () => armTick(player, player.getCurrentFrame());
    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('pause', onPause);
    player.addEventListener('play', onPlay);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('play', onPlay);
      cancelTicks();
    };
  }, [player, armTick, cancelTicks]);

  // Play only while someone can see it (saves battery, keeps the phone cool).
  useEffect(() => {
    if (!player) return;
    if (active) player.play();
    else player.pause();
  }, [player, active]);

  useEffect(() => {
    soundRef.current = soundOn;
    if (soundOn && player?.isPlaying()) armTick(player, player.getCurrentFrame());
    else cancelTicks();
  }, [soundOn, player, armTick, cancelTicks]);

  const selectExercise = (id: WorkoutType, { reveal }: { reveal: boolean }) => {
    if (id === exerciseId) return;
    cancelTicks();
    setExerciseId(id);
    setBeat(0);
    if (reveal) {
      // Chosen from the grid: bring the demo into view if it's mostly off screen.
      const card = cardRef.current;
      const top = card?.getBoundingClientRect().top ?? 0;
      if (card && (top < 0 || top > window.innerHeight * 0.35)) scrollToEl(card);
    }
  };

  const selectCount = (i: number) => {
    if (i === countIndex) return;
    cancelTicks();
    setCountById((prevCounts) => ({ ...prevCounts, [exerciseId]: i }));
    setBeat(0);
  };

  const changeBpm = (delta: number) => {
    const nextBpm = Math.min(range.maxBpm, Math.max(range.minBpm, bpm + delta));
    if (nextBpm === bpm) return;
    if (player) {
      const nextTiming = timing(ex, opt, nextBpm);
      const phase = player.getCurrentFrame() / t.framesPerBeat;
      pendingSeekRef.current = Math.round(phase * nextTiming.framesPerBeat) % nextTiming.durationInFrames;
    }
    setBpmByKey((prevBpms) => ({ ...prevBpms, [bpmKey]: nextBpm }));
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
            <span className="workout-tile-icon">{WORKOUT_ICONS[e.id]}</span>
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
            <h3 className="demo-title">{ex.name}</h3>
          </div>
          <IconButton
            label={c.next(next.name)}
            icon={<ChevronRight aria-hidden />}
            onClick={() => selectExercise(next.id, { reveal: false })}
          />
        </div>
        {ex.counts.length > 1 && (
          <div className="count-picker" role="group" aria-label={c.countGroup(ex.name)}>
            {ex.counts.map((o, i) => (
              <Button key={o.label} variant="secondary" aria-pressed={i === countIndex} onClick={() => selectCount(i)}>
                {o.label}
              </Button>
            ))}
          </div>
        )}
        <p className="demo-howto">{opt.howTo}</p>
        {canShowMine &&
          (savedLook ? (
            <div className="count-picker figure-picker" role="group" aria-label={c.figureGroup}>
              <Button variant="secondary" aria-pressed={showMine} onClick={() => setShowMine(true)}>
                {c.myCharacter}
              </Button>
              <Button variant="secondary" aria-pressed={!showMine} onClick={() => setShowMine(false)}>
                {c.stickFigure}
              </Button>
            </div>
          ) : (
            <a className="btn btn--ghost make-character" href="/lab.html">
              <Shirt aria-hidden />
              {c.makeCharacter}
            </a>
          ))}

        <div className="demo-stage">
          <Suspense fallback={<div className="demo-loading">{c.loading}</div>}>
            <div key={bpmKey} className="stage-fade" role="img" aria-label={c.stageLabel(ex.name)}>
              <DemoPlayer
                playerRef={setPlayer}
                exercise={ex}
                bpm={bpm}
                beatsPerRep={opt.beatsPerRep}
                stepsPerBeat={opt.stepsPerBeat}
                look={canShowMine && showMine ? savedLook : null}
                durationInFrames={t.durationInFrames}
              />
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
        <p className="visually-hidden">{c.count(opt.beatWords)}</p>
        {/* A continuous beat shows words only (Step, Step…); counted workouts show numbers too. */}
        {opt.stepsPerBeat === 2 ? (
          // Two steps per beat: one box per beat holding its two step numbers,
          // [1 2] [1 2] [1 2] [1 2]. The box lights with the beat; the number
          // lights with the step.
          <ol className="beats beats--steps" aria-hidden>
            {Array.from({ length: opt.beatWords.length / 2 }, (_, g) => (
              <li key={g} className={cx('beat', 'beat-pair', Math.floor(litCell / 2) === g && 'is-on')}>
                {opt.beatWords.slice(g * 2, g * 2 + 2).map((word, k) => (
                  <span key={k} className={cx('step-num', g * 2 + k === litCell && 'is-lit')}>
                    {word}
                  </span>
                ))}
              </li>
            ))}
          </ol>
        ) : (
          <ol className={cx('beats', `beats--${t.count}`, ex.continuous && 'beats--words')} aria-hidden>
            {opt.beatWords.map((word, i) => (
              <li key={i} className={cx('beat', i === litCell && 'is-on')}>
                {!ex.continuous && <span className="beat-num">{i + 1}</span>}
                <span className="beat-word">{word}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="speed" role="group" aria-label={c.speedGroup}>
          <BpmReadout
            className="speed-readout"
            aria-live="polite"
            bpm={bpm}
            unit={c.unit}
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
