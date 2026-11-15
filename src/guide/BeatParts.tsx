import { useRef, useState } from 'react';
import { Volume2, VolumeX, Check, Minus, Plus, Play, Square, RotateCcw, Hand } from 'lucide-react';
import { usePageVisible, useSoundOwner } from './beatAudio';
import { useBeatClock, useInView } from './useBeatClock';
import { paceWord } from './exercises';

/** Event timestamps are on the performance.now() clock in modern browsers; guard old ones. */
function eventTime(e: { timeStamp: number }) {
  const now = performance.now();
  return e.timeStamp > 0 && e.timeStamp <= now + 50 ? e.timeStamp : now;
}

/* ── Step 1: see it, hear it, tap it ─────────────────────────────────────── */

const ON_BEAT_MS = 150; // generous, so it feels encouraging
const GOAL = 4;

type TapResult = { n: number; kind: 'on' | 'early' | 'late'; streak: number };

function tapMessage(tap: TapResult | null) {
  if (!tap) return 'Tap the big button each time the circle lights up.';
  if (tap.kind === 'on' && tap.streak >= GOAL) return 'You’ve got it! That’s moving to the beat.';
  if (tap.kind === 'on') return 'On the beat!';
  if (tap.kind === 'early') return 'A little early. Wait for the light.';
  return 'A little late. Tap right as it lights up.';
}

export function BeatPulse() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('step-1');
  const { beat, offsetFromBeat } = useBeatClock(60, 4, { active: inView && visible, sound });
  const [tap, setTap] = useState<TapResult | null>(null);
  const lastTapRef = useRef(-Infinity);

  const registerTap = (time: number) => {
    if (time - lastTapRef.current < 200) return; // ignore accidental double taps
    lastTapRef.current = time;
    const off = offsetFromBeat(time);
    if (off === null) return;
    const kind = Math.abs(off) <= ON_BEAT_MS ? 'on' : off < 0 ? 'early' : 'late';
    navigator.vibrate?.(12);
    setTap((prev) => ({
      n: (prev?.n ?? 0) + 1,
      kind,
      streak: kind === 'on' ? (prev?.streak ?? 0) + 1 : 0,
    }));
  };

  const streak = Math.min(tap?.streak ?? 0, GOAL);
  const done = (tap?.streak ?? 0) >= GOAL;

  return (
    <div className="pulse-card" ref={cardRef}>
      <div className="pulse-ring" aria-hidden>
        <span key={beat} className={`pulse-dot ${beat === 0 ? 'is-first' : ''}`}>
          {beat + 1}
        </span>
      </div>
      <ol className="pulse-count" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className={i === beat ? 'is-on' : ''}>{i + 1}</li>
        ))}
      </ol>
      <p className="pulse-caption">
        This is <strong>60 beats per minute</strong>: one beat every second.
      </p>
      <button
        type="button"
        className={`btn-primary ${sound ? 'is-active' : ''}`}
        aria-pressed={sound}
        onClick={() => setSound(!sound)}
      >
        {sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
        {sound ? 'Stop the sound' : 'Hear the beat'}
      </button>
      {sound && (
        <p className="hint">Can’t hear it? Turn up the volume, and check your phone isn’t on silent.</p>
      )}

      <div className="tap-zone">
        <p className="tap-title">Now you try</p>
        <button
          type="button"
          className={`tap-pad ${tap ? `is-${tap.kind}` : ''}`}
          onPointerDown={(e) => registerTap(eventTime(e))}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              registerTap(eventTime(e));
            }
          }}
          onClick={(e) => {
            if (e.detail === 0) registerTap(performance.now()); // screen readers
          }}
        >
          {tap && <span key={tap.n} className="tap-ripple" aria-hidden />}
          <Hand aria-hidden className="tap-icon" />
          Tap on the beat
        </button>
        <p className={`tap-feedback ${tap ? `is-${tap.kind}` : ''} ${done ? 'is-done' : ''}`} aria-live="polite">
          {tap?.kind === 'on' && <Check aria-hidden />}
          {tapMessage(tap)}
        </p>
        <div className="tap-streak" aria-label={`${streak} of ${GOAL} on the beat in a row`} role="img">
          {Array.from({ length: GOAL }, (_, i) => (
            <span key={i} className={i < streak ? 'is-on' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Step 3: tap a speed to hear it ──────────────────────────────────────── */

const SPEEDS = [
  { bpm: 70, word: 'Slow', note: 'Relaxed and easy' },
  { bpm: 90, word: 'Steady', note: 'A comfortable, even pace' },
  { bpm: 110, word: 'Fast', note: 'Quicker, more effort' },
];

function SpeedRow({ bpm, word, note }: (typeof SPEEDS)[number]) {
  const ref = useRef<HTMLButtonElement>(null);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const [on, setOn] = useSoundOwner(`speed-${bpm}`);
  const { beat } = useBeatClock(bpm, 4, { active: on && inView && visible, sound: on });

  return (
    <li>
      <button
        ref={ref}
        type="button"
        className={`speed-row ${on ? 'is-on' : ''}`}
        aria-pressed={on}
        onClick={() => setOn(!on)}
      >
        <span className="speed-dot-wrap" aria-hidden>
          {on ? (
            <span key={beat} className="speed-dot is-live" />
          ) : (
            <span className="speed-dot" style={{ animationDuration: `${60 / bpm}s` }} />
          )}
        </span>
        <span className="speed-text">
          <span className="speed-row-word">{word}</span>
          <span className="speed-row-note">{note}</span>
          <span className="speed-row-action">
            {on ? <Square aria-hidden fill="currentColor" /> : <Volume2 aria-hidden />}
            {on ? 'Playing. Tap to stop' : 'Tap to hear'}
          </span>
        </span>
        <span className="speed-row-bpm">
          {bpm}
          <small>BPM</small>
        </span>
      </button>
    </li>
  );
}

export function SpeedCompare() {
  return (
    <ul className="speeds">
      {SPEEDS.map((s) => (
        <SpeedRow key={s.bpm} {...s} />
      ))}
    </ul>
  );
}

/* ── Step 4: find your pace, for real ────────────────────────────────────── */

const PACE_START = 100;
const PACE_MIN = 60;
const PACE_MAX = 140;
const PACE_STEP = 10;

export function PaceFinder() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const [bpm, setBpm] = useState(PACE_START);
  const [phase, setPhase] = useState<'idle' | 'going' | 'found'>('idle');
  const [note, setNote] = useState('');
  const [sound, setSound] = useSoundOwner('pace');
  const { beat } = useBeatClock(bpm, 4, { active: phase === 'going' && inView && visible, sound });

  const start = () => {
    setBpm(PACE_START);
    setPhase('going');
    setNote('');
    setSound(true);
  };
  const adjust = (dir: 1 | -1) => {
    const next = Math.min(PACE_MAX, Math.max(PACE_MIN, bpm + dir * PACE_STEP));
    if (next === bpm) {
      setNote(dir < 0 ? 'This is the slowest speed. Take a rest if you need one.' : 'This is the fastest speed here.');
      return;
    }
    setBpm(next);
    setNote(`${dir < 0 ? 'Slower' : 'Faster'}: now ${next} beats per minute. How does it feel?`);
  };
  const found = () => {
    setPhase('found');
    setSound(false);
  };

  return (
    <div className="pace-card" ref={ref}>
      {phase === 'idle' && (
        <>
          <p className="pace-intro">
            Sit or stand, and <strong>march your feet in place</strong>, one step on each beat.
          </p>
          <button type="button" className="btn-primary btn-wide" onClick={start}>
            <Play aria-hidden fill="currentColor" strokeWidth={0} /> Start the beat
          </button>
        </>
      )}

      {phase === 'going' && (
        <>
          <div className="pace-live">
            <span key={beat} className="pace-dot" aria-hidden />
            <div className="pace-readout" aria-live="polite">
              <span className="pace-num">{bpm}</span>
              <span className="pace-unit">beats per minute · {paceWord(bpm)}</span>
            </div>
          </div>
          <p className="pace-note" aria-live="polite">{note || 'March along. How does it feel?'}</p>
          <div className="pace-choices">
            <button type="button" className="choice-btn" onClick={() => adjust(-1)}>
              <span className="choice-icon" aria-hidden><Minus /></span>
              <span><strong>Too hard</strong><small>Go slower</small></span>
            </button>
            <button type="button" className="choice-btn is-ok" onClick={found}>
              <span className="choice-icon" aria-hidden><Check /></span>
              <span><strong>Just right</strong><small>Keep this speed</small></span>
            </button>
            <button type="button" className="choice-btn" onClick={() => adjust(1)}>
              <span className="choice-icon" aria-hidden><Plus /></span>
              <span><strong>Too easy</strong><small>Go faster</small></span>
            </button>
          </div>
          <button
            type="button"
            className="text-btn"
            aria-pressed={sound}
            onClick={() => setSound(!sound)}
          >
            {sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            {sound ? 'Turn sound off' : 'Turn sound on'}
          </button>
        </>
      )}

      {phase === 'found' && (
        <div className="pace-found" aria-live="polite">
          <span className="pace-found-icon" aria-hidden><Check /></span>
          <p className="pace-found-title">
            Your pace today: <strong>{bpm} beats per minute</strong>
          </p>
          <p className="pace-found-note">
            That’s how it works: start at a suggested speed, then go slower or faster until it feels
            right. Your pace can change from day to day, and that’s fine.
          </p>
          <button type="button" className="action-btn" onClick={start}>
            <RotateCcw aria-hidden /> Try again
          </button>
        </div>
      )}
    </div>
  );
}
