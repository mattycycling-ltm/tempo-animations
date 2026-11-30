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

const BPM = 80;
const COUNT = 4;

/**
 * Step 1: see the beat and hear it, as a 4-count example at 80 BPM (TTTB
 * Revisions 2). The pulsing dot and the row of four count 1-2-3-4. The sound
 * has a higher accent beep on the 4, so you can hear where each count ends.
 * Under the card, a note that most fitness music is in a 4-count.
 */
export function Step1Beat() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('step-1');
  // `beat` is the position in the 4-count; `tick` counts every beat (-1 = waiting for the first).
  const { beat, tick } = useBeatClock(BPM, COUNT, { active: inView && visible, sound });

  return (
    <>
      <Card center ref={cardRef} className="beat-card">
        <div className="pulse-ring" aria-hidden>
          <span key={tick} className={cx('pulse-dot', tick < 0 && 'is-waiting')}>
            {beat + 1}
          </span>
        </div>
        <ol className="pulse-count" aria-hidden>
          {Array.from({ length: COUNT }, (_, i) => (
            <li key={i} className={cx(tick >= 0 && i === beat && 'is-on')}>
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
      </Card>
      {/* Under the card: most fitness music is in 4. */}
      <p className="step-body four-count-note">
        <RichText text={c.fourCount} />
      </p>
    </>
  );
}
