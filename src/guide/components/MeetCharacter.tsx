import { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Shirt } from 'lucide-react';
import { content } from '../content';
import { GUIDE_EXERCISES } from '../exercises';
import { prefersReducedMotion, useInView, usePageVisible } from '../lib/hooks';
import { IconButton } from './ui';
import { Character } from '../../lab/character/Character';
import { CHARACTERS, DEFAULT_LOOKS, HAIR_COLOR, SKIN, TOP_COLOR, VIEWS, type Look, type Swatch } from '../../lab/character/look';
import { saveLook, useSavedLook } from '../../lab/character/storage';
import { WORKOUTS } from '../../lab/workouts';
import { useBeatLoop } from '../../lab/useBeatLoop';

/** The character's workouts in the guide's order (gentlest first). */
const ORDER = GUIDE_EXERCISES.map((e) => WORKOUTS.find((w) => w.id === e.id)).filter((w) => w !== undefined);
const JUMP_ROPE = WORKOUTS.find((w) => w.id === 'jumprope') ?? WORKOUTS[0];

/**
 * Before "How it works": their character, already working out, with arrows
 * to see it do each workout, and a "Customize character" drop-down: pick a
 * ready-made character, then change the skin, hair and top colours and the
 * view. Every change is saved and is the character shown in the steps after.
 */
export function MeetCharacter() {
  const c = content.character;
  const look = useSavedLook() ?? DEFAULT_LOOKS.woman;
  const [index, setIndex] = useState(() => Math.max(0, ORDER.indexOf(JUMP_ROPE)));
  const workout = ORDER[index];
  const prev = ORDER[(index + ORDER.length - 1) % ORDER.length];
  const next = ORDER[(index + 1) % ORDER.length];

  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  const pageVisible = usePageVisible();
  const [reduced] = useState(prefersReducedMotion);
  const { phase, restart } = useBeatLoop({ bpm: workout.defaultBpm, running: inView && pageVisible && !reduced, sound: false });
  const go = (i: number) => {
    setIndex(i);
    restart(); // start the new workout from count 1
  };

  const set = <K extends keyof Look>(key: K, value: Look[K]) => saveLook({ ...look, [key]: value });
  // The ready-made character they have now (front or side view doesn't count).
  const picked = CHARACTERS.find((ch) => (Object.keys(ch.look) as (keyof Look)[]).every((k) => k === 'view' || ch.look[k] === look[k]));

  return (
    <section className="card meet" aria-labelledby="meet-title">
      <h2 id="meet-title" className="meet-title">
        {c.title}
      </h2>

      <div className="meet-head">
        <IconButton label={c.previous(prev.name)} icon={<ChevronLeft aria-hidden />} onClick={() => go((index + ORDER.length - 1) % ORDER.length)} />
        <p className="meet-workout" aria-live="polite">
          {workout.name}
        </p>
        <IconButton label={c.next(next.name)} icon={<ChevronRight aria-hidden />} onClick={() => go((index + 1) % ORDER.length)} />
      </div>
      <div ref={stageRef} className="meet-stage">
        <Character look={look} pose={reduced ? workout.still : workout.pose(phase)} className="meet-figure" title={c.art(workout.name)} />
      </div>

      <details className="meet-custom">
        <summary className="meet-summary">
          <Shirt aria-hidden className="meet-icon" />
          <span className="meet-summary-text">{c.customize}</span>
          <ChevronDown aria-hidden className="meet-chevron" />
        </summary>

        <div className="meet-options">
          <fieldset className="meet-group">
            <legend className="meet-legend">{c.pick}</legend>
            <div className="meet-people">
              {CHARACTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className="tile tile--stack meet-person"
                  aria-pressed={picked?.id === ch.id}
                  onClick={() => saveLook({ ...ch.look, view: look.view })}
                >
                  <Character look={ch.look} pose={JUMP_ROPE.still} className="meet-art" crop />
                  <span className="meet-name">{ch.name}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <Swatches legend={c.skin} name="meet-skin" options={SKIN} value={look.skin} onChange={(v) => set('skin', v)} />
          {look.hairStyle !== 'bald' && (
            <Swatches legend={c.hair} name="meet-hair" options={HAIR_COLOR} value={look.hairColor} onChange={(v) => set('hairColor', v)} />
          )}
          <Swatches legend={c.top} name="meet-top" options={TOP_COLOR} value={look.topColor} onChange={(v) => set('topColor', v)} />

          <fieldset className="meet-group">
            <legend className="meet-legend">{c.view}</legend>
            <div className="meet-views">
              {VIEWS.map((v) => (
                <label key={v.id} className="meet-view">
                  <input className="visually-hidden" type="radio" name="meet-view" checked={look.view === v.id} onChange={() => set('view', v.id)} />
                  {v.label}
                </label>
              ))}
            </div>
            <p className="meet-note">{c.viewNote}</p>
          </fieldset>
        </div>
      </details>
    </section>
  );
}

/** A row of colour dots (native radio buttons, so they work with a keyboard and screen readers). */
function Swatches({ legend, name, options, value, onChange }: { legend: string; name: string; options: Swatch[]; value: string; onChange: (color: string) => void }) {
  const current = options.find((o) => o.color === value);
  return (
    <fieldset className="meet-group">
      <legend className="meet-legend">
        {legend}
        {current && <span className="meet-legend-value"> · {current.name}</span>}
      </legend>
      <div className="meet-swatches">
        {options.map((o) => (
          <label key={o.id} className="meet-swatch">
            <input className="visually-hidden" type="radio" name={name} checked={o.color === value} onChange={() => onChange(o.color)} />
            <span className="meet-swatch-dot" style={{ background: o.color }} />
            <span className="visually-hidden">{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
