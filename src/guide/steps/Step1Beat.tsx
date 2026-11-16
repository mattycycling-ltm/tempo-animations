import { useRef, useState } from 'react';
import { Volume2, VolumeX, Check, Hand } from 'lucide-react';
import { content } from '../content';
import { useSoundOwner } from '../lib/audio';
import { useBeatClock } from '../lib/useBeatClock';
import { useInView, usePageVisible } from '../lib/hooks';
import { cx } from '../lib/cx';
import { Button, Card } from '../components/ui';
import { RichText } from '../components/RichText';
import './Step1Beat.css';

const c = content.step1;

const BPM = 60;
const COUNT = 4;
/** A tap this close to a beat (ms) counts as "on the beat". Generous on purpose. */
const ON_BEAT_MS = 150;
/** Taps in a row needed for the "You've got it!" message. */
const GOAL = 4;
/** Ignore a second tap this soon after the first (accidental double taps). */
const DOUBLE_TAP_MS = 200;

type TapResult = { n: number; kind: 'on' | 'early' | 'late'; streak: number };

/** Event timestamps use the performance.now() clock in modern browsers; guard old ones. */
function eventTime(e: { timeStamp: number }) {
  const now = performance.now();
  return e.timeStamp > 0 && e.timeStamp <= now + 50 ? e.timeStamp : now;
}

function tapMessage(tap: TapResult | null) {
  if (!tap) return c.tapIdle;
  if (tap.kind === 'on') return tap.streak >= GOAL ? c.tapDone : c.tapOn;
  return tap.kind === 'early' ? c.tapEarly : c.tapLate;
}

/** Step 1: see the beat, hear it, then tap along and get gentle feedback. */
export function Step1Beat() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('step-1');
  const { beat, offsetFromBeat } = useBeatClock(BPM, COUNT, { active: inView && visible, sound });
  const [tap, setTap] = useState<TapResult | null>(null);
  const lastTapRef = useRef(-Infinity);

  const registerTap = (time: number) => {
    if (time - lastTapRef.current < DOUBLE_TAP_MS) return;
    lastTapRef.current = time;
    const off = offsetFromBeat(time);
    if (off === null) return;
    const kind = Math.abs(off) <= ON_BEAT_MS ? 'on' : off < 0 ? 'early' : 'late';
    // A light buzz on Android (ignored elsewhere). Browsers only allow it once
    // a first tap has finished, so the very first touch of a visit can't buzz.
    if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate?.(12);
    setTap((prev) => ({
      n: (prev?.n ?? 0) + 1,
      kind,
      streak: kind === 'on' ? (prev?.streak ?? 0) + 1 : 0,
    }));
  };

  const streak = Math.min(tap?.streak ?? 0, GOAL);
  const done = (tap?.streak ?? 0) >= GOAL;

  return (
    <Card center ref={cardRef} className="beat-card">
      <div className="pulse-ring" aria-hidden>
        <span key={beat} className={cx('pulse-dot', beat === 0 && 'is-first')}>
          {beat + 1}
        </span>
      </div>
      <ol className="pulse-count" aria-hidden>
        {Array.from({ length: COUNT }, (_, i) => (
          <li key={i} className={cx(i === beat && 'is-on')}>
            {i + 1}
          </li>
        ))}
      </ol>
      <p className="pulse-caption">
        <RichText text={c.caption} />
      </p>
      <Button
        variant="primary"
        active={sound}
        icon={sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
        onClick={() => setSound(!sound)}
      >
        {sound ? c.stopSound : c.hear}
      </Button>
      {sound && <p className="sound-hint">{c.soundHint}</p>}

      <div className="tap-zone">
        <p className="tap-title">{c.tapTitle}</p>
        <button
          type="button"
          className={cx('tap-pad', tap && `is-${tap.kind}`)}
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
          {c.tapButton}
        </button>
        <p className={cx('tap-feedback', tap && `is-${tap.kind}`, done && 'is-done')} aria-live="polite">
          {tap?.kind === 'on' && <Check aria-hidden />}
          {tapMessage(tap)}
        </p>
        <div className="tap-streak" role="img" aria-label={c.streak(streak, GOAL)}>
          {Array.from({ length: GOAL }, (_, i) => (
            <span key={i} className={cx(i < streak && 'is-on')} />
          ))}
        </div>
      </div>
    </Card>
  );
}
