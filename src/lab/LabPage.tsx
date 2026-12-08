import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw, Shirt, Shuffle, Volume2, VolumeX, X } from 'lucide-react';
import { Button, BpmReadout, Card, Chip, IconButton } from '../guide/components/ui';
import { useSoundOwner } from '../guide/lib/audio';
import { usePageVisible } from '../guide/lib/hooks';
import { cx } from '../guide/lib/cx';
import { Character } from './character/Character';
import { WORKOUTS, type LabWorkout } from './workouts';
import {
  BODIES,
  BUILDS,
  CHARACTERS,
  DEFAULT_LOOKS,
  FACIAL_HAIR,
  HAIR_COLOR,
  HAIR_STYLES,
  SHORTS_COLOR,
  SHORTS_LENGTHS,
  SKIN,
  TOP_COLOR,
  TOP_STYLES,
  VIEWS,
  randomLook,
  type Choice,
  type Look,
  type Swatch,
} from './character/look';
import { useBeatLoop } from './useBeatLoop';
import { readLook, saveLook } from './character/storage';
import './LabPage.css';

/* Character lab (test page, not linked from the guide): a cartoon character
   doing a workout to the beat (any of the guide's workouts), with a full look editor. */

const STEP = 5;

const clampTo = (w: LabWorkout, n: number) => Math.min(w.maxBpm, Math.max(w.minBpm, Math.round(n)));

function loadLook(): Look {
  return readLook() ?? DEFAULT_LOOKS.woman;
}

export function LabPage() {
  const [look, setLook] = useState<Look>(loadLook);
  const [workout, setWorkout] = useState<LabWorkout>(WORKOUTS[0]);
  const [bpm, setBpm] = useState(WORKOUTS[0].defaultBpm);
  const clampBpm = (n: number) => clampTo(workout, n);
  const [running, setRunning] = useState(true);
  const visible = usePageVisible();
  const [sound, setSound] = useSoundOwner('lab');
  const taps = useRef<number[]>([]);
  const { phase, beats, resetBeats, restart } = useBeatLoop({
    bpm,
    running: running && visible,
    sound,
    accentEvery: workout.accent ? workout.beatsPerRep : 0,
  });
  const chooseWorkout = (w: LabWorkout) => {
    if (w.id === workout.id) return;
    setWorkout(w);
    setBpm(w.defaultBpm);
    taps.current = [];
    restart();
  };
  const reps = Math.floor(beats / workout.beatsPerRep);
  const beatInRep = Math.floor(phase) % workout.beatsPerRep;

  // Saved for next time, and for the guide's Step 2 to show.
  useEffect(() => {
    saveLook(look);
  }, [look]);

  const set = <K extends keyof Look>(key: K, value: Look[K]) => setLook((l) => ({ ...l, [key]: value }));

  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const now = e.timeStamp;
    const recent = taps.current.filter((t) => now - t < 2500);
    recent.push(now);
    taps.current = recent.slice(-5);
    if (taps.current.length >= 2) {
      const gaps = taps.current.slice(1).map((t, i) => t - taps.current[i]);
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      setBpm(clampBpm(60000 / avg));
    }
  };

  const sheetRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const openSheet = () => {
    // On a phone, bring the character to the top so it stays in view above the sheet.
    const top = stageRef.current?.offsetTop ?? 0;
    if (window.scrollY < top) window.scrollTo({ top, behavior: 'instant' });
    sheetRef.current?.showModal();
  };
  const closeSheet = () => sheetRef.current?.close();

  const pose = workout.pose(phase);
  // The view is how you look at the character, not part of who it is: picking, random and reset keep it.
  const keepView = (l: Look): Look => ({ ...l, view: look.view });
  const picked = CHARACTERS.find((c) => (Object.keys(look) as (keyof Look)[]).every((k) => k === 'view' || c.look[k] === look[k]));
  const who = look.body === 'woman' ? 'woman' : 'man';

  return (
    <div className="lab">
      <header className="lab-head">
        <img src="/mbs-mark.png" alt="" width={36} height={36} />
        <h1 className="lab-title">Character lab</h1>
        <Chip tone="neutral">Test</Chip>
      </header>

      <div className="lab-layout">
        <section ref={stageRef} className="lab-stage-wrap" aria-label="Preview">
          <Card flush className="lab-stage">
            <Character look={look} pose={pose} title={`A ${who} doing ${workout.name.toLowerCase()} at ${bpm} beats-per-minute`} />
            <p className="lab-count" aria-live="off">
              <span className="lab-count-num">{reps}</span> {workout.unit}
            </p>
            <Button variant="secondary" className="lab-customize" icon={<Shirt aria-hidden />} onClick={openSheet} aria-haspopup="dialog">
              Customize
            </Button>
          </Card>
        </section>

        <div className="lab-controls">
          <Card className="lab-panel">
            <div className="lab-choices" role="group" aria-label="Workout">
              {WORKOUTS.map((w) => (
                <button key={w.id} type="button" className={cx('lab-choice', w.id === workout.id && 'is-on')} aria-pressed={w.id === workout.id} onClick={() => chooseWorkout(w)}>
                  {w.name}
                </button>
              ))}
            </div>
            <Choices legend="View" name="view" options={VIEWS} value={look.view} onChange={(v) => set('view', v)} />
            <h2 className="lab-panel-title">{workout.title}</h2>
            <p className="lab-hint">{workout.hint}</p>
            {workout.words && (
              <ol className="lab-beats" aria-hidden>
                {workout.words.map((word, i) => (
                  <li key={i} className={cx('lab-beat', running && i === beatInRep && 'is-on')}>
                    <span className="lab-beat-num">{i + 1}</span>
                    <span className="lab-beat-word">{word}</span>
                  </li>
                ))}
              </ol>
            )}

            <div className="lab-bpm">
              <IconButton label="Slower" icon={<Minus aria-hidden />} onClick={() => setBpm((b) => clampBpm(b - STEP))} disabled={bpm <= workout.minBpm} />
              <BpmReadout bpm={bpm} unit="beats-per-minute" size="lg" aria-live="polite" />
              <IconButton label="Faster" icon={<Plus aria-hidden />} onClick={() => setBpm((b) => clampBpm(b + STEP))} disabled={bpm >= workout.maxBpm} />
            </div>
            <label className="visually-hidden" htmlFor="lab-bpm-range">
              Speed in beats-per-minute
            </label>
            <input
              id="lab-bpm-range"
              className="lab-range"
              type="range"
              min={workout.minBpm}
              max={workout.maxBpm}
              step={1}
              value={bpm}
              onChange={(e) => setBpm(clampBpm(Number(e.target.value)))}
            />

            <div className="lab-presets" role="group" aria-label="Speed presets">
              {workout.presets.map((p) => (
                <button key={p.label} type="button" className="tile tile--stack lab-preset" aria-pressed={bpm === p.bpm} onClick={() => setBpm(p.bpm)}>
                  <span className="lab-preset-name">{p.label}</span>
                  <span className="lab-preset-bpm">{p.bpm}</span>
                </button>
              ))}
            </div>

            <div className="lab-actions">
              <Button variant="primary" icon={running ? <Pause aria-hidden /> : <Play aria-hidden />} onClick={() => setRunning(!running)}>
                {running ? 'Pause' : 'Play'}
              </Button>
              <Button variant="secondary" onClick={tap}>
                Tap
              </Button>
              <Button variant="secondary" active={sound} icon={sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />} onClick={() => setSound(!sound)}>
                {sound ? 'Sound off' : 'Sound on'}
              </Button>
            </div>
            <p className="lab-hint">Tap along with your music to set the speed.</p>
            <Button variant="ghost" icon={<RotateCcw aria-hidden />} onClick={resetBeats}>
              Reset count
            </Button>
          </Card>

        </div>
      </div>

      {/* Your character: opens from the Customize button. A side panel on wide
          screens, a bottom sheet on phones (the character stays visible above). */}
      <dialog
        ref={sheetRef}
        className="lab-sheet"
        aria-labelledby="lab-sheet-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSheet(); // tap outside the panel
        }}
      >
        <div className="lab-sheet-inner">
          <header className="lab-sheet-head">
            <h2 id="lab-sheet-title" className="lab-panel-title">
              Your character
            </h2>
            <IconButton label="Close" icon={<X aria-hidden />} onClick={closeSheet} />
          </header>
          <div className="lab-sheet-body">
            <section className="lab-panel" aria-labelledby="lab-pick-title">
              <h3 id="lab-pick-title" className="lab-section-title">Pick a character</h3>
              <div className="lab-people" role="group" aria-label="Characters">
                {CHARACTERS.map((c) => (
                  <button key={c.id} type="button" className="tile tile--stack lab-person" aria-pressed={picked?.id === c.id} onClick={() => setLook(keepView(c.look))}>
                    <Character look={keepView(c.look)} pose={WORKOUTS[0].still} className="lab-person-art" crop />
                    <span className="lab-person-name">{c.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="lab-panel" aria-labelledby="lab-custom-title">
              <div className="lab-panel-row">
                <h3 id="lab-custom-title" className="lab-section-title">Customize{picked ? ` ${picked.name}` : ''}</h3>
                <div className="lab-panel-tools">
                  <Button variant="ghost" icon={<Shuffle aria-hidden />} onClick={() => setLook(keepView(randomLook(look.body)))}>
                    Random
                  </Button>
                  <Button variant="ghost" icon={<RotateCcw aria-hidden />} onClick={() => setLook(keepView(DEFAULT_LOOKS[look.body]))}>
                    Reset
                  </Button>
                </div>
              </div>

              <Choices legend="Body" name="body" options={BODIES} value={look.body} onChange={(v) => set('body', v)} />
              <Choices legend="Build" name="build" options={BUILDS} value={look.build} onChange={(v) => set('build', v)} />
              <Swatches legend="Skin" name="skin" options={SKIN} value={look.skin} onChange={(v) => set('skin', v)} />
              <Choices legend="Hair" name="hair-style" options={HAIR_STYLES} value={look.hairStyle} onChange={(v) => set('hairStyle', v)} />
              {look.hairStyle !== 'bald' && (
                <Swatches legend="Hair color" name="hair-color" options={HAIR_COLOR} value={look.hairColor} onChange={(v) => set('hairColor', v)} />
              )}
              <Choices legend="Top" name="top-style" options={TOP_STYLES} value={look.topStyle} onChange={(v) => set('topStyle', v)} />
              <Swatches legend="Top color" name="top-color" options={TOP_COLOR} value={look.topColor} onChange={(v) => set('topColor', v)} />
              <Choices legend="Shorts" name="shorts-length" options={SHORTS_LENGTHS} value={look.shortsLength} onChange={(v) => set('shortsLength', v)} />
              <Swatches legend="Shorts color" name="shorts-color" options={SHORTS_COLOR} value={look.shortsColor} onChange={(v) => set('shortsColor', v)} />
              <Choices legend="Beard" name="facial-hair" options={FACIAL_HAIR} value={look.facialHair} onChange={(v) => set('facialHair', v)} />
              <Toggle legend="Glasses" name="glasses" value={look.glasses} onChange={(v) => set('glasses', v)} />
              <Toggle legend="Headband" name="headband" value={look.headband} onChange={(v) => set('headband', v)} />
              <Choices
                legend="Cap"
                name="cap"
                options={[
                  { id: 'off', label: 'No cap' },
                  { id: 'on', label: 'Cap' },
                ]}
                value={look.cap ? 'on' : 'off'}
                onChange={(v) => set('cap', v === 'on')}
              />
            </section>
          </div>
          <footer className="lab-sheet-foot">
            <Button variant="primary" block onClick={closeSheet}>
              Done
            </Button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}

/** Yes / no as two word buttons. */
function Toggle({ legend, name, value, onChange }: { legend: string; name: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Choices
      legend={legend}
      name={name}
      options={[
        { id: 'off', label: 'No' },
        { id: 'on', label: 'Yes' },
      ]}
      value={value ? 'on' : 'off'}
      onChange={(v) => onChange(v === 'on')}
    />
  );
}

/** A row of color circles (native radio buttons, so arrow keys work). */
function Swatches({ legend, name, options, value, onChange }: { legend: string; name: string; options: Swatch[]; value: string; onChange: (color: string) => void }) {
  const current = options.find((o) => o.color === value);
  return (
    <fieldset className="lab-group">
      <legend className="lab-legend">
        {legend}
        {current && <span className="lab-legend-value"> · {current.name}</span>}
      </legend>
      <div className="lab-swatches">
        {options.map((o) => (
          <label key={o.id} className="lab-swatch">
            <input className="visually-hidden" type="radio" name={name} checked={o.color === value} onChange={() => onChange(o.color)} />
            <span className="lab-swatch-dot" style={{ background: o.color }} />
            <span className="visually-hidden">{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A row of word buttons (native radio buttons). */
function Choices<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: Choice<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="lab-group">
      <legend className="lab-legend">{legend}</legend>
      <div className="lab-choices">
        {options.map((o) => (
          <label key={o.id} className={cx('lab-choice', o.id === value && 'is-on')}>
            <input className="visually-hidden" type="radio" name={name} checked={o.id === value} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
