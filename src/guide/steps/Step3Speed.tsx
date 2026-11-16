import { useRef } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { content } from '../content';
import { useSoundOwner } from '../lib/audio';
import { useBeatClock } from '../lib/useBeatClock';
import { useInView, usePageVisible } from '../lib/hooks';
import { cx } from '../lib/cx';
import './Step3Speed.css';

const c = content.step3;

/** One speed you can tap to hear. Only one plays at a time (see useSoundOwner). */
function SpeedRow({ bpm, word, note }: (typeof c.speeds)[number]) {
  const ref = useRef<HTMLButtonElement>(null);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const [on, setOn] = useSoundOwner(`step-3-${bpm}`);
  const { beat } = useBeatClock(bpm, 4, { active: on && inView && visible, sound: on });

  return (
    <li>
      <button
        ref={ref}
        type="button"
        className={cx('tile speed-row', on && 'is-selected')}
        onClick={() => setOn(!on)}
      >
        <span className="speed-dot-wrap" aria-hidden>
          {on ? (
            // Playing: one pop per beat, in time with the sound.
            <span key={beat} className="speed-dot is-live" />
          ) : (
            // Idle: a gentle CSS pulse at this speed.
            <span className="speed-dot" style={{ animationDuration: `${60 / bpm}s` }} />
          )}
        </span>
        <span className="speed-row-text">
          <span className="speed-row-word">{word}</span>
          <span className="speed-row-note">{note}</span>
          <span className="speed-row-action">
            {on ? <Square aria-hidden fill="currentColor" /> : <Volume2 aria-hidden />}
            {on ? c.playing : c.tapToHear}
          </span>
        </span>
        <span className="speed-row-bpm">
          {bpm} <small>{c.unit}</small>
        </span>
      </button>
    </li>
  );
}

/** Step 3: Slow / Steady / Fast side by side; tap one to hear it. */
export function Step3Speed() {
  return (
    <ul className="speed-list">
      {c.speeds.map((s) => (
        <SpeedRow key={s.bpm} {...s} />
      ))}
    </ul>
  );
}
