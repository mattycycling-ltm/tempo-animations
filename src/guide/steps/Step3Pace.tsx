import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { content } from '../content';
import { paceWord } from '../exercises';
import { useSoundOwner } from '../lib/audio';
import { useBeatClock } from '../lib/useBeatClock';
import { useInView, usePageVisible } from '../lib/hooks';
import { cx } from '../lib/cx';
import { BpmReadout, Button, Card, IconCircle } from '../components/ui';
import { RichText } from '../components/RichText';
import './Step3Pace.css';

const c = content.step3;

/** Suggested starting speed, limits and step size for the pace finder (BPM). */
const PACE = { start: 100, min: 70, max: 150, step: 10 };

type Phase = 'idle' | 'going' | 'found';

/**
 * Step 3: march in place to a beat and answer "Too hard / Just right / Too
 * easy" until the speed fits. Shows the idea of finding your pace in practice.
 */
export function Step3Pace() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const [bpm, setBpm] = useState(PACE.start);
  const [phase, setPhase] = useState<Phase>('idle');
  const [note, setNote] = useState('');
  const [sound, setSound] = useSoundOwner('step-3');
  // A plain, even beat for marching: no higher beep on the 4.
  const { tick } = useBeatClock(bpm, 4, { active: phase === 'going' && inView && visible, sound, accent: false });

  // The button you just pressed disappears when the phase changes, so move
  // focus to the new question or result. Keeps keyboard and screen-reader
  // users in place (and reads the new text out).
  const promptRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (phase === 'going') promptRef.current?.focus({ preventScroll: true });
    if (phase === 'found') resultRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const start = () => {
    setBpm(PACE.start);
    setPhase('going');
    setNote('');
    setSound(true);
  };

  const adjust = (dir: 1 | -1) => {
    const next = Math.min(PACE.max, Math.max(PACE.min, bpm + dir * PACE.step));
    if (next === bpm) {
      setNote(dir < 0 ? c.atSlowest : c.atFastest);
      return;
    }
    setBpm(next);
    setNote(dir < 0 ? c.nowSlower(next) : c.nowFaster(next));
  };

  const finish = () => {
    setPhase('found');
    setSound(false);
  };

  return (
    <Card center ref={ref} className="pace-card">
      {phase === 'idle' && (
        <>
          <p className="pace-intro">
            <RichText text={c.intro} />
          </p>
          <Button variant="primary" block icon={<Play aria-hidden fill="currentColor" strokeWidth={0} />} onClick={start}>
            {c.start}
          </Button>
        </>
      )}

      {phase === 'going' && (
        <>
          <div className="pace-live">
            <span key={tick} className={cx('pace-dot', tick < 0 && 'is-waiting')} aria-hidden />
            {/* No aria-live here: the note below already says the new speed. */}
            <BpmReadout bpm={bpm} unit={c.unit} word={paceWord(bpm)} size="lg" align="start" />
          </div>
          <p ref={promptRef} tabIndex={-1} className="pace-note" aria-live="polite">
            {note || c.prompt}
          </p>
          <div className="pace-choices">
            <button type="button" className="tile pace-choice" onClick={() => adjust(-1)}>
              <IconCircle>
                <Minus />
              </IconCircle>
              <span className="pace-choice-text">
                <strong>{c.tooHard}</strong>
                <small>{c.tooHardHint}</small>
              </span>
            </button>
            {/* Same style as the others (it isn't "selected"); the solid check marks the goal. */}
            <button type="button" className="tile pace-choice" onClick={finish}>
              <IconCircle tone="solid">
                <Check />
              </IconCircle>
              <span className="pace-choice-text">
                <strong>{c.justRight}</strong>
                <small>{c.justRightHint}</small>
              </span>
            </button>
            <button type="button" className="tile pace-choice" onClick={() => adjust(1)}>
              <IconCircle>
                <Plus />
              </IconCircle>
              <span className="pace-choice-text">
                <strong>{c.tooEasy}</strong>
                <small>{c.tooEasyHint}</small>
              </span>
            </button>
          </div>
          <Button
            variant="ghost"
            icon={sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            onClick={() => setSound(!sound)}
          >
            {sound ? c.turnSoundOff : c.turnSoundOn}
          </Button>
        </>
      )}

      {phase === 'found' && (
        <div className="pace-found">
          <IconCircle size="lg" tone="solid">
            <Check />
          </IconCircle>
          <p ref={resultRef} tabIndex={-1} className="pace-found-title">
            <RichText text={c.found(bpm)} />
          </p>
          <p className="pace-found-note">{c.foundNote}</p>
          <Button variant="secondary" icon={<RotateCcw aria-hidden />} onClick={start}>
            {c.again}
          </Button>
        </div>
      )}
    </Card>
  );
}
