# Playground Page — Design Spec
Date: 2026-09-13

## Context

The original BeatSpeed app (initial commit `8f0d257`) was a standalone workout previewer with a sidebar of exercise buttons, a BPM range slider (50–200), and conditional cadence/variant sub-options for push-ups, running, and burpees. This was removed during the website buildout. The Playground page brings that sandbox experience back as a first-class navigation destination, now with SVG silhouette exercise icons instead of plain text buttons.

Goal: give users a free-form space to explore any of the 8 exercise animations at any BPM without being locked into a structured workout session.

---

## Navigation

Two changes to `src/components/Navbar.tsx`:

1. Add `'playground'` to the `PageView` union type (currently lines 3–11)
2. Add an entry to the `navItems` array between Experts and MyBeatSpeed:
   ```ts
   { id: 'playground', label: 'Playground' }
   ```

Both the desktop nav and mobile drawer render from `navItems`, so one addition covers both.

---

## Page Layout

```
┌──────────────────────────────────────────────────────┐
│  TEMPO SANDBOX (eyebrow)                             │
│  Pick an exercise. Set the pace. (headline)          │
│                                                      │
│  [ Push-ups ] [ Pull-ups ] [ Abs ] [ Dips ]          │
│  [ Burpees  ] [ Running  ] [ Walking ] [ Jump Rope ] │
│  (SVG silhouette icon cards, 8 total, scrollable     │
│   on mobile, horizontal row on desktop)              │
│                                                      │
├──────────────────┬───────────────────────────────────┤
│                  │  TEMPO                            │
│  Remotion        │  [90]  BPM                        │
│  Player          │  [◄────●────►] range slider       │
│  (portrait bezel │  50 ─────────────────── 200       │
│   looping at     │                                   │
│   current BPM)   │  CADENCE  (pushups only)          │
│                  │  [4 beats / rep] [2 beats / rep]  │
│                  │                                   │
│                  │  CADENCE  (running only)           │
│                  │  [1 beat / step] [2 beats / step] │
│                  │                                   │
│                  │  VARIANT  (burpees only)           │
│                  │  [Simple] [Moderate] [Full]        │
│                  │                                   │
│                  │  METRONOME SOUND                  │
│                  │  [Off]  toggle  [On]              │
└──────────────────┴───────────────────────────────────┘
```

On mobile (< 768px): icon row wraps to two rows of 4. Player stacks above controls.

---

## State

All state lives in `PlaygroundView`. No lifting needed.

| State | Type | Default |
|-------|------|---------|
| `workoutType` | `WorkoutType` | `'pushups'` |
| `bpmState` | `Record<WorkoutType, number>` | seeded from defaults below |
| `pushupBeats` | `2 \| 4` | `4` |
| `runningBeats` | `1 \| 2` | `1` |
| `burpeeVariant` | `BurpeeVariant` | `'FULL'` |
| `tickEnabled` | `boolean` | `false` |

**BPM defaults per exercise (from original OG commit):**

| Exercise | Default BPM | Beats/Rep |
|----------|-------------|-----------|
| pushups | 120 | 4 |
| pullups | 90 | 4 |
| abs | 85 | 4 |
| dips | 70 | 2 |
| burpees | 90 | 8 |
| running | 130 | 1 |
| walking | 95 | 1 |
| jumprope | 130 | 1 |

Switching exercises restores that exercise's individual BPM (per-exercise BPM memory, not shared).

---

## SVG Silhouette Icons

One SVG per exercise type, inlined as JSX in `PlaygroundView.tsx` (no external files). Each icon is a simple stick-figure silhouette showing the characteristic pose of the exercise. Style: thin line strokes in `currentColor`, sized at 48×48 viewBox.

| Exercise | Pose to depict |
|----------|----------------|
| pushups | Figure horizontal, arms partially bent, in push-up position |
| pullups | Figure hanging from horizontal bar, arms extended upward |
| abs | Figure with knees bent, torso raised (crunch position) |
| dips | Figure between two supports, arms bent, body lowered |
| burpees | Figure airborne, arms raised, legs extended (jump phase) |
| running | Figure mid-stride, one knee raised, arms swinging |
| walking | Figure in walking pose, slight forward lean |
| jumprope | Figure airborne with rope arc below feet |

Active icon: emerald border + background tint (`--apple-accent-soft`). Hover: border becomes visible.

---

## Remotion Player

Uses the existing exported animation components from `src/AnimationPreview.tsx`:
`PushupAnimation`, `PullupAnimation`, `SitupAnimation`, `DipsAnimation`, `BurpeeAnimation`, `RunningAnimation`, `WalkingAnimation`, `JumpropeAnimation`

Player config:
- `compositionWidth={1080}`, `compositionHeight={1920}`, `fps={60}`
- `autoPlay`, `loop`, `acknowledgeRemotionLicense`
- `key={`${workoutType}-${currentBpm}-${pushupBeats}-${runningBeats}-${burpeeVariant}`}` — remounts on any relevant change
- `durationInFrames` computed as: `Math.round(60 * (60 / currentBpm) * effectiveBeatsPerRep * 4)`

`effectiveBeatsPerRep`:
- pushups → `pushupBeats`
- running → `runningBeats`
- all others → that exercise's `beatsPerRep` from the defaults table

Metronome: use existing `useMetronome` hook. `enabled={tickEnabled && /* isPlaying state from player */}`. Since the player auto-plays and loops, treat `isPlaying` as always true for the playground — just pass `tickEnabled` directly.

---

## Metronome

Import `useMetronome` from `../useMetronome`. Pass a `playerRef` created with `useRef<PlayerRef>(null)` and attach it to the `<Player ref={playerRef} />`. This matches the pattern used in `FollowAlongView`.

---

## BPM Slider

- Range: 50–200
- Gradient track fill (same CSS custom property trick used in original: `--pct: ${((bpm - 50) / 150) * 100}%`)
- Updates `bpmState[workoutType]` on change (preserves per-exercise memory)
- Displays current BPM as a large number above the slider

---

## Files to Create/Modify

| File | Change |
|------|--------|
| `src/views/PlaygroundView.tsx` | New file — all playground UI and state |
| `src/components/Navbar.tsx` | Add `'playground'` to `PageView` type and nav items |
| `src/App.tsx` | Add `'playground'` case to `renderCurrentView` switch |
| `src/App.css` | Add playground-specific CSS classes |

---

## CSS Classes

```
.playground-view            — page wrapper (extends .page-view)
.playground-icon-row        — horizontal scroll container for 8 exercise icons
.playground-icon-card       — individual icon card (SVG + label)
.playground-icon-card.active — selected state: emerald border + bg tint
.playground-main-grid       — 2-col layout: player left, controls right
.playground-player-bezel    — dark framed container for Remotion Player (portrait)
.playground-controls        — right-side controls panel
.playground-bpm-display     — large BPM number above slider
.playground-bpm-slider      — styled range input (reuse bpm-input CSS pattern from original)
.playground-section-label   — small all-caps label for each control group
.playground-toggle-group    — horizontal group of toggle buttons
.playground-toggle-btn      — individual toggle button
.playground-toggle-btn.active — selected state

@media (max-width: 768px)
  .playground-main-grid → single column, player on top
  .playground-icon-row → wraps to 2 rows of 4
```

---

## Verification

1. `npm run dev` → click Playground in nav
2. Page loads with push-ups selected, animation playing at 120 BPM
3. Click each of the 8 exercise icons → animation switches, BPM restores to that exercise's individual value
4. Drag BPM slider → animation speed updates, BPM number updates
5. Select Push-ups → cadence toggle (4/2 beats) appears
6. Select Running → cadence toggle (1/2 beats) appears
7. Select Burpees → variant toggle (Simple/Moderate/Full) appears
8. Select Abs, Dips, Walking, Jump Rope → no sub-options panel
9. Toggle Metronome Sound → audio ticks enable/disable
10. Mobile: icons wrap to 2 rows, player stacks above controls
11. `npm run build` → no TypeScript errors
  