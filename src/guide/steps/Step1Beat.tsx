import { useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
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

/** Beats in one minute at this speed: the bar fills in exactly one minute. */
const MINUTE_BEATS = BPM;

/**
 * Step 1: see the beat and hear it: one even, continuous beat. The pulsing dot
 * counts the beats (1, 2, 3… 60) and the one-minute bar fills one block per
 * beat, so both say the same thing: 60 beats in one minute is 60 BPM.
 * There's deliberately no 1-2-3-4 here; counts belong to the workouts.
 */
export function Step1Beat() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('step-1');
  // `beat` is the position within the minute (0–59); -1 tick = waiting for the first beat.
  const { beat, tick } = useBeatClock(BPM, MINUTE_BEATS, { active: inView && visible, sound, accent: false });
  const counted = tick < 0 ? 0 : beat + 1;

  return (
    <Card center ref={cardRef} className="beat-card">
      <div className="pulse-ring" aria-hidden>
        <span key={tick} className={cx('pulse-dot', tick < 0 && 'is-waiting')}>
          {counted || ''}
        </span>
      </div>
      <MinuteBar filled={counted} />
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
    </Card>
  );
}

/** One minute as a bar of 60 blocks. Each beat fills the next block; it starts over after a minute. */
function MinuteBar({ filled }: { filled: number }) {
  return (
    <div className="minute" aria-hidden>
      <div className="minute-head">
        <span>{c.minute}</span>
        <strong className="minute-count">{c.beatsSoFar(filled)}</strong>
      </div>
      <ol className="minute-bar">
        {Array.from({ length: MINUTE_BEATS }, (_, i) => (
          <li key={i} className={cx(i < filled && 'is-filled', i === filled - 1 && 'is-now')} />
        ))}
      </ol>
      <div className="minute-scale">
        <span>{c.minuteStart}</span>
        <span>{c.minuteEnd}</span>
      </div>
    </div>
  );
}
