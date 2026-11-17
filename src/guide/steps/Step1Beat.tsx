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
const COUNT = 4;

/** Step 1: see the beat (a pulsing 1-2-3-4) and hear it. */
export function Step1Beat() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('step-1');
  const { beat, tick } = useBeatClock(BPM, COUNT, { active: inView && visible, sound });

  return (
    <Card center ref={cardRef} className="beat-card">
      <div className="pulse-ring" aria-hidden>
        <span key={tick} className={cx('pulse-dot', beat === 0 && 'is-first', tick < 0 && 'is-waiting')}>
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
  );
}
