# Playground Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Playground" nav tab — a free-form sandbox where users can pick any of the 8 exercise types via SVG silhouette icons and adjust BPM with a slider to preview the live Remotion animation.

**Architecture:** Single new view `PlaygroundView.tsx` with all state self-contained. Routing wired through the existing `PageView` type in `Navbar.tsx` and the switch in `App.tsx`. All animation components, `useMetronome`, and CSS variables are already defined — this page reuses them directly.

**Tech Stack:** React 19, TypeScript, Remotion 4 (`@remotion/player`), CSS custom properties

## Global Constraints

- Design system: dark bg `#000`, emerald accent `var(--apple-accent)` = `#10b981`, CSS vars in `:root` in `src/App.css`
- No new npm dependencies
- Navigation via `onNavigate(page, params?)` prop pattern — match all existing views
- `PageView` type lives in `src/components/Navbar.tsx` — add `'playground'` there, nowhere else
- BPM defaults from original OG commit (`8f0d257`): pushups 120, pullups 90, abs 85, dips 70, burpees 90, running 130, walking 95, jumprope 130
- `useMetronome` signature: `{ bpm, enabled, beatsPerRep, playerRef, fps }` — see `src/views/FollowAlongView.tsx` for reference

---

## File Map

| File | Change |
|------|--------|
| `src/components/Navbar.tsx` | Add `'playground'` to `PageView` union; add to `navItems` array |
| `src/App.tsx` | Import `PlaygroundView`; add `'playground'` case to `renderCurrentView` |
| `src/views/PlaygroundView.tsx` | New file — all UI and state |
| `src/App.css` | Append playground CSS block |

---

### Task 1: Routing Setup

Wire `'playground'` into the navigation and router so clicking the nav item renders a placeholder page. Verifiable before the full view is built.

**Files:**
- Modify: `src/components/Navbar.tsx`
- Modify: `src/App.tsx`
- Create: `src/views/PlaygroundView.tsx` (shell only)

**Interfaces:**
- Produces: `PlaygroundView` component that accepts `{ onNavigate: (page: PageView, params?: Record<string, string>) => void }`
- Produces: `'playground'` added to `PageView` union type (used by all views)

- [ ] **Step 1: Add `'playground'` to PageView type and navItems in Navbar.tsx**

In `src/components/Navbar.tsx`, update the `PageView` type (currently ends at `'completion'`):

```ts
export type PageView =
  | 'home'
  | 'learn'
  | 'workouts'
  | 'workout-detail'
  | 'follow-along'
  | 'experts'
  | 'playground'
  | 'mybeatspeed'
  | 'completion';
```

In the same file, update `navItems` array (add between experts and mybeatspeed):

```ts
const navItems: { id: PageView; label: string; badge?: string }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'learn', label: 'Science & Tempo' },
  { id: 'workouts', label: 'Workouts' },
  { id: 'experts', label: 'ITC Experts' },
  { id: 'playground', label: 'Playground' },
  { id: 'mybeatspeed', label: 'MyBeatSpeed', badge: 'Soon' },
];
```

- [ ] **Step 2: Create PlaygroundView shell**

Create `src/views/PlaygroundView.tsx`:

```tsx
import type { PageView } from '../components/Navbar';

interface PlaygroundViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function PlaygroundView({ onNavigate: _onNavigate }: PlaygroundViewProps) {
  return (
    <div className="page-view playground-view">
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">Tempo Sandbox</span>
        <h1 className="apple-hero-headline">Pick an exercise. Set the pace.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Try any exercise at any BPM. No structured workout — just you, the beat, and the movement.
        </p>
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Import and route PlaygroundView in App.tsx**

In `src/App.tsx`, add import after the existing view imports:

```tsx
import { PlaygroundView } from './views/PlaygroundView';
```

In the `renderCurrentView` switch (add before the `default` case):

```tsx
case 'playground':
  return <PlaygroundView onNavigate={handleNavigate} />;
```

- [ ] **Step 4: Verify routing works**

Run: `npm run dev`

Expected:
- "Playground" appears in the navbar between ITC Experts and MyBeatSpeed (both desktop and mobile drawer)
- Clicking it shows the page with the hero text "Pick an exercise. Set the pace."
- No TypeScript errors in the terminal

- [ ] **Step 5: Commit**

```bash
git add src/components/Navbar.tsx src/App.tsx src/views/PlaygroundView.tsx
git commit -m "feat: add Playground nav route and view shell"
```

---

### Task 2: Full PlaygroundView + CSS

Replace the shell with the complete component: 8 SVG exercise icon cards, Remotion Player, BPM slider, conditional cadence/variant sub-options, and metronome toggle. Add all playground CSS.

**Files:**
- Modify: `src/views/PlaygroundView.tsx` (full implementation)
- Modify: `src/App.css` (append playground CSS block)

**Interfaces:**
- Consumes: `PlaygroundView` shell from Task 1 (same file path, same props interface)
- Consumes: `PushupAnimation`, `PullupAnimation`, `SitupAnimation`, `DipsAnimation`, `BurpeeAnimation`, `RunningAnimation`, `WalkingAnimation`, `JumpropeAnimation` from `../AnimationPreview`
- Consumes: `useMetronome({ bpm, enabled, beatsPerRep, playerRef, fps })` from `../useMetronome`
- Consumes: `WorkoutType`, `BurpeeVariant` from `../types`
- Consumes: `Player`, `PlayerRef` from `@remotion/player`
- Consumes: existing CSS classes `.btn-sound-toggle.on/.off` (already in App.css — used by FollowAlongView)

- [ ] **Step 1: Add playground CSS to App.css**

Append this entire block to the end of `src/App.css` (before the utility classes section around line 1701, or at the very end):

```css
/* ─── Playground Page ───────────────────────────────────────── */
.playground-icon-row {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  justify-content: center;
}

.playground-icon-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-inner);
  padding: 0.85rem 0.7rem;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.15s;
  min-width: 70px;
  color: var(--apple-text-secondary);
}

.playground-icon-card:hover {
  background: var(--apple-card-hover);
  border-color: var(--apple-border-hover);
  color: var(--apple-text-primary);
  transform: translateY(-2px);
}

.playground-icon-card.active {
  background: var(--apple-accent-soft);
  border-color: var(--apple-accent);
  color: var(--apple-accent);
}

.playground-icon-svg {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.playground-icon-svg svg {
  width: 100%;
  height: 100%;
}

.playground-icon-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

.playground-main-grid {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2.5rem;
  align-items: start;
}

@media (max-width: 768px) {
  .playground-main-grid {
    grid-template-columns: 1fr;
  }
  .playground-icon-row {
    justify-content: flex-start;
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 0.5rem;
    scrollbar-width: none;
  }
  .playground-icon-row::-webkit-scrollbar { display: none; }
}

.playground-player-bezel {
  width: 260px;
  height: 462px;
  border-radius: 28px;
  overflow: hidden;
  border: 1px solid var(--apple-border);
  background: #000;
  box-shadow: 0 0 0 1px var(--apple-border), 0 24px 60px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
}

.playground-controls {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding-top: 0.25rem;
}

.playground-control-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.playground-section-label {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--apple-text-tertiary);
}

.playground-bpm-display {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  line-height: 1;
}

.playground-bpm-number {
  font-size: 3.2rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--apple-accent);
}

.playground-bpm-unit {
  font-size: 1rem;
  font-weight: 600;
  color: var(--apple-text-secondary);
}

.playground-bpm-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(
    to right,
    var(--apple-accent) var(--pct),
    rgba(255, 255, 255, 0.12) var(--pct)
  );
  outline: none;
  cursor: pointer;
}

.playground-bpm-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
  cursor: grab;
}

.playground-bpm-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
  cursor: grab;
}

.playground-slider-range-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.65rem;
  color: var(--apple-text-tertiary);
  font-family: monospace;
}

.playground-toggle-group {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.playground-toggle-btn {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-inner);
  color: var(--apple-text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.5rem 1rem;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.playground-toggle-btn:hover {
  background: var(--apple-card-hover);
  border-color: var(--apple-border-hover);
  color: var(--apple-text-primary);
}

.playground-toggle-btn.active {
  background: var(--apple-accent-soft);
  border-color: var(--apple-accent);
  color: var(--apple-accent);
}
```

- [ ] **Step 2: Replace PlaygroundView shell with full implementation**

Replace the entire contents of `src/views/PlaygroundView.tsx` with:

```tsx
import { useState, useRef, useMemo } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { useMetronome } from '../useMetronome';
import type { WorkoutType, BurpeeVariant } from '../types';
import type { PageView } from '../components/Navbar';
import {
  PushupAnimation,
  PullupAnimation,
  SitupAnimation,
  DipsAnimation,
  BurpeeAnimation,
  RunningAnimation,
  WalkingAnimation,
  JumpropeAnimation,
} from '../AnimationPreview';

const FPS = 60;
const REPS_TO_SHOW = 4;

const EXERCISES: { id: WorkoutType; label: string; defaultBpm: number; beatsPerRep: number }[] = [
  { id: 'pushups',  label: 'Push-ups',  defaultBpm: 120, beatsPerRep: 4 },
  { id: 'pullups',  label: 'Pull-ups',  defaultBpm: 90,  beatsPerRep: 4 },
  { id: 'abs',      label: 'Abs',       defaultBpm: 85,  beatsPerRep: 4 },
  { id: 'dips',     label: 'Dips',      defaultBpm: 70,  beatsPerRep: 2 },
  { id: 'burpees',  label: 'Burpees',   defaultBpm: 90,  beatsPerRep: 8 },
  { id: 'running',  label: 'Running',   defaultBpm: 130, beatsPerRep: 1 },
  { id: 'walking',  label: 'Walking',   defaultBpm: 95,  beatsPerRep: 1 },
  { id: 'jumprope', label: 'Jump Rope', defaultBpm: 130, beatsPerRep: 1 },
];

const ExerciseIcons: Record<WorkoutType, React.ReactElement> = {
  pushups: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="40" cy="12" r="4" />
      <line x1="36" y1="14" x2="8" y2="28" />
      <line x1="26" y1="19" x2="20" y2="30" />
      <line x1="20" y1="30" x2="16" y2="28" />
      <line x1="18" y1="23" x2="12" y2="34" />
      <line x1="12" y1="34" x2="8" y2="32" />
      <line x1="8" y1="28" x2="2" y2="38" />
      <line x1="12" y1="26" x2="6" y2="36" />
    </svg>
  ),
  pullups: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="4" x2="44" y2="4" />
      <circle cx="24" cy="14" r="4" />
      <line x1="20" y1="12" x2="14" y2="4" />
      <line x1="28" y1="12" x2="34" y2="4" />
      <line x1="24" y1="18" x2="24" y2="32" />
      <line x1="24" y1="32" x2="18" y2="44" />
      <line x1="24" y1="32" x2="30" y2="44" />
    </svg>
  ),
  abs: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="36" cy="10" r="4" />
      <line x1="32" y1="13" x2="18" y2="24" />
      <line x1="18" y1="24" x2="6" y2="28" />
      <line x1="6" y1="28" x2="10" y2="42" />
      <line x1="10" y1="42" x2="20" y2="38" />
      <line x1="32" y1="14" x2="24" y2="26" />
      <line x1="18" y1="22" x2="28" y2="18" />
    </svg>
  ),
  dips: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="4" x2="6" y2="24" />
      <line x1="42" y1="4" x2="42" y2="24" />
      <circle cx="24" cy="18" r="4" />
      <line x1="24" y1="22" x2="24" y2="36" />
      <line x1="20" y1="26" x2="6" y2="22" />
      <line x1="28" y1="26" x2="42" y2="22" />
      <line x1="24" y1="36" x2="18" y2="46" />
      <line x1="24" y1="36" x2="30" y2="46" />
    </svg>
  ),
  burpees: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="6" r="4" />
      <line x1="24" y1="10" x2="24" y2="28" />
      <line x1="24" y1="16" x2="8" y2="8" />
      <line x1="24" y1="16" x2="40" y2="8" />
      <line x1="24" y1="28" x2="14" y2="42" />
      <line x1="24" y1="28" x2="34" y2="42" />
    </svg>
  ),
  running: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="30" cy="6" r="4" />
      <line x1="30" y1="10" x2="22" y2="26" />
      <line x1="24" y1="14" x2="12" y2="20" />
      <line x1="28" y1="16" x2="38" y2="22" />
      <line x1="22" y1="26" x2="14" y2="36" />
      <line x1="14" y1="36" x2="18" y2="44" />
      <line x1="22" y1="26" x2="30" y2="38" />
      <line x1="30" y1="38" x2="22" y2="44" />
    </svg>
  ),
  walking: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="6" r="4" />
      <line x1="24" y1="10" x2="22" y2="26" />
      <line x1="22" y1="16" x2="12" y2="22" />
      <line x1="22" y1="16" x2="32" y2="22" />
      <line x1="22" y1="26" x2="16" y2="38" />
      <line x1="16" y1="38" x2="20" y2="44" />
      <line x1="22" y1="26" x2="28" y2="36" />
      <line x1="28" y1="36" x2="24" y2="42" />
    </svg>
  ),
  jumprope: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="6" r="4" />
      <line x1="24" y1="10" x2="24" y2="28" />
      <line x1="24" y1="16" x2="10" y2="24" />
      <line x1="24" y1="16" x2="38" y2="24" />
      <line x1="24" y1="28" x2="20" y2="36" />
      <line x1="24" y1="28" x2="28" y2="36" />
      <path d="M8 26 Q24 44 40 26" />
    </svg>
  ),
};

interface PlaygroundViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function PlaygroundView({ onNavigate: _onNavigate }: PlaygroundViewProps) {
  const [workoutType, setWorkoutType] = useState<WorkoutType>('pushups');
  const [bpmState, setBpmState] = useState<Record<WorkoutType, number>>(
    Object.fromEntries(EXERCISES.map(e => [e.id, e.defaultBpm])) as Record<WorkoutType, number>
  );
  const [pushupBeats, setPushupBeats] = useState<2 | 4>(4);
  const [runningBeats, setRunningBeats] = useState<1 | 2>(1);
  const [burpeeVariant, setBurpeeVariant] = useState<BurpeeVariant>('FULL');
  const [tickEnabled, setTickEnabled] = useState(false);

  const playerRef = useRef<PlayerRef>(null);
  const currentExercise = EXERCISES.find(e => e.id === workoutType)!;
  const currentBpm = bpmState[workoutType];

  const effectiveBeatsPerRep =
    workoutType === 'pushups' ? pushupBeats :
    workoutType === 'running' ? runningBeats :
    currentExercise.beatsPerRep;

  const durationInFrames = useMemo(() => {
    const framesPerBeat = FPS * (60 / currentBpm);
    return Math.round(framesPerBeat * effectiveBeatsPerRep * REPS_TO_SHOW);
  }, [currentBpm, effectiveBeatsPerRep]);

  useMetronome({
    bpm: currentBpm,
    enabled: tickEnabled,
    beatsPerRep: effectiveBeatsPerRep,
    playerRef,
    fps: FPS,
  });

  const handleBpmChange = (newBpm: number) =>
    setBpmState(prev => ({ ...prev, [workoutType]: newBpm }));

  const sliderPct = `${((currentBpm - 50) / 150) * 100}%`;

  const renderAnimation = () => {
    switch (workoutType) {
      case 'pullups':  return <PullupAnimation bpm={currentBpm} />;
      case 'abs':      return <SitupAnimation bpm={currentBpm} />;
      case 'dips':     return <DipsAnimation bpm={currentBpm} />;
      case 'burpees':
        return (
          <BurpeeAnimation
            bpm={currentBpm}
            variant={burpeeVariant}
            title={`${burpeeVariant} BURPEES`}
            intensity={currentBpm <= 80 ? 'LOW' : currentBpm <= 110 ? 'MID' : 'HIGH'}
          />
        );
      case 'running':  return <RunningAnimation bpm={currentBpm} beatsPerRep={runningBeats} />;
      case 'walking':  return <WalkingAnimation bpm={currentBpm} />;
      case 'jumprope': return <JumpropeAnimation bpm={currentBpm} />;
      case 'pushups':
      default:         return <PushupAnimation bpm={currentBpm} beatsPerRep={pushupBeats} />;
    }
  };

  return (
    <div className="page-view playground-view">
      {/* Hero */}
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">Tempo Sandbox</span>
        <h1 className="apple-hero-headline">Pick an exercise. Set the pace.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Try any exercise at any BPM. No structured workout — just you, the beat, and the movement.
        </p>
      </section>

      {/* Exercise icon selector */}
      <div className="playground-icon-row mt-8">
        {EXERCISES.map(ex => (
          <button
            key={ex.id}
            className={`playground-icon-card ${workoutType === ex.id ? 'active' : ''}`}
            onClick={() => setWorkoutType(ex.id)}
          >
            <div className="playground-icon-svg">{ExerciseIcons[ex.id]}</div>
            <span className="playground-icon-label">{ex.label}</span>
          </button>
        ))}
      </div>

      {/* Player + Controls */}
      <div className="playground-main-grid mt-8">
        {/* Remotion Player */}
        <div className="playground-player-bezel">
          <Player
            ref={playerRef}
            key={`${workoutType}-${currentBpm}-${pushupBeats}-${runningBeats}-${burpeeVariant}`}
            component={renderAnimation}
            durationInFrames={durationInFrames}
            compositionWidth={1080}
            compositionHeight={1920}
            fps={FPS}
            autoPlay
            loop
            acknowledgeRemotionLicense
            style={{ width: '100%', height: '100%' }}
          />
        </div>

        {/* Controls sidebar */}
        <div className="playground-controls">
          {/* BPM */}
          <div className="playground-control-group">
            <span className="playground-section-label">Tempo</span>
            <div className="playground-bpm-display">
              <span className="playground-bpm-number">{currentBpm}</span>
              <span className="playground-bpm-unit">BPM</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              value={currentBpm}
              onChange={e => handleBpmChange(Number(e.target.value))}
              className="playground-bpm-slider"
              style={{ '--pct': sliderPct } as React.CSSProperties}
            />
            <div className="playground-slider-range-labels">
              <span>50</span>
              <span>200</span>
            </div>
          </div>

          {/* Pushup cadence — only when pushups selected */}
          {workoutType === 'pushups' && (
            <div className="playground-control-group">
              <span className="playground-section-label">Cadence</span>
              <div className="playground-toggle-group">
                <button
                  className={`playground-toggle-btn ${pushupBeats === 4 ? 'active' : ''}`}
                  onClick={() => setPushupBeats(4)}
                >
                  4 beats / rep
                </button>
                <button
                  className={`playground-toggle-btn ${pushupBeats === 2 ? 'active' : ''}`}
                  onClick={() => setPushupBeats(2)}
                >
                  2 beats / rep
                </button>
              </div>
            </div>
          )}

          {/* Running cadence — only when running selected */}
          {workoutType === 'running' && (
            <div className="playground-control-group">
              <span className="playground-section-label">Cadence</span>
              <div className="playground-toggle-group">
                <button
                  className={`playground-toggle-btn ${runningBeats === 1 ? 'active' : ''}`}
                  onClick={() => setRunningBeats(1)}
                >
                  1 beat / step
                </button>
                <button
                  className={`playground-toggle-btn ${runningBeats === 2 ? 'active' : ''}`}
                  onClick={() => setRunningBeats(2)}
                >
                  2 beats / step
                </button>
              </div>
            </div>
          )}

          {/* Burpee variant — only when burpees selected */}
          {workoutType === 'burpees' && (
            <div className="playground-control-group">
              <span className="playground-section-label">Variant</span>
              <div className="playground-toggle-group">
                {(['SIMPLE', 'MODERATE', 'FULL'] as BurpeeVariant[]).map(v => (
                  <button
                    key={v}
                    className={`playground-toggle-btn ${burpeeVariant === v ? 'active' : ''}`}
                    onClick={() => setBurpeeVariant(v)}
                  >
                    {v[0] + v.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Metronome sound toggle */}
          <div className="playground-control-group">
            <span className="playground-section-label">Metronome Sound</span>
            <button
              className={`btn-sound-toggle ${tickEnabled ? 'on' : 'off'}`}
              onClick={() => setTickEnabled(prev => !prev)}
            >
              {tickEnabled ? 'Audio Active' : 'Muted'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify the full Playground page**

Run: `npm run dev` and navigate to Playground.

Check each item:
1. Page loads — push-ups selected (active icon), animation playing at 120 BPM
2. Click each of the 8 exercise icons — animation switches, BPM restores to that exercise's value (e.g. clicking Running shows 130 BPM, switching back to Push-ups shows 120 BPM)
3. Drag the BPM slider — BPM number updates live, animation speed changes
4. With Push-ups selected: "Cadence" section shows with "4 beats / rep" / "2 beats / rep" toggles
5. With Running selected: "Cadence" section shows with "1 beat / step" / "2 beats / step" toggles
6. With Burpees selected: "Variant" section shows with Simple / Moderate / Full toggles
7. With Abs, Dips, Walking, Jump Rope selected: no cadence/variant section shown
8. Metronome Sound toggle switches between "Muted" and "Audio Active"
9. Mobile (narrow viewport): icon row scrolls horizontally, player stacks above controls
10. Run `npm run build` — no TypeScript errors

- [ ] **Step 4: Commit**

```bash
git add src/views/PlaygroundView.tsx src/App.css
git commit -m "feat: implement Playground page with SVG exercise icons, BPM slider, and Remotion animations"
```
