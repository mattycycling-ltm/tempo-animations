# Tempo Animations

BPM-synced workout animations for YouTube overlay videos. Each exercise is rendered as a procedural SVG stick figure that loops perfectly in time with any given tempo.

## Quick Start

```bash
npm install
npm run dev       # → http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview production build
npm run lint      # oxlint
```

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Remotion Player 4** — renders frame-accurate 1080×1920 compositions inline
- **Web Audio API** — metronome with lookahead scheduling (no drift)
- **OxLint** — linting with React hooks rules

## URL Parameters

The app reads URL query params for external control. All are optional:

| Param | Values | Default | Description |
|---|---|---|---|
| `workout` | `pushups`, `pullups`, `abs`, `dips`, `burpees`, `running`, `walking`, `jumprope` | `pushups` | Which exercise to display |
| `bpm` | `50`–`200` | Per-exercise default | Tempo in beats per minute |
| `beats` | `1`, `2`, `4` | Per-exercise default | Beats per rep (pushups: 2 or 4, running: 1 or 2) |
| `variant` | `SIMPLE`, `MODERATE`, `FULL` | `FULL` | Burpee complexity variant |
| `metronome` | `on` | off | Enable audio metronome tick |
| `controls` | `false` | visible | Hide the sidebar settings panel |

**Example:** `?workout=dips&bpm=120&metronome=on&controls=false`

## Architecture

```
App.tsx                        ← UI controls + Remotion <Player>
  ├── useMetronome.ts          ← Web Audio metronome hook
  └── AnimationPreview.tsx     ← Animation compositions
        └── remotion-components/
              ├── figureConstants.ts   ← Shared SVG geometry & colors
              ├── kinematics.ts        ← IK solver (shared by 4 figures)
              ├── types.ts             ← Shared TypeScript types
              ├── Background.tsx       ← Grid + noise overlay
              ├── PreviewOverlay.tsx   ← Glass-morphism HUD + beat tracker
              ├── Metronome.tsx        ← Remotion audio tick scheduler
              └── *Figure.tsx          ← Exercise animations (8 total)
```

### How BPM → Frame Math Works

All animations are driven by a single formula:

```
framesPerBeat = FPS × (60 / BPM)
framesPerRep  = framesPerBeat × beatsPerRep
loopDuration  = framesPerRep × REPS_TO_SHOW (default 4)
```

At 60 FPS and 120 BPM: each beat = 30 frames. A 4-beat push-up rep = 120 frames. 4 reps = 480 frames total loop.

### Exercise Animations

Each `*Figure.tsx` is a self-contained SVG animation that accepts `{ startFrame, bpm, top? }` as base props (see `BaseFigureProps` in `figureConstants.ts`):

| Component | Beats/Rep | Notes |
|---|---|---|
| `PushupFigure` | 2 or 4 | Rigid plank IK, elbow flare, lockout glow |
| `PullupFigure` | 4 | Bar hang, explosive pull, chin-over glow |
| `SitupFigure` | 4 | Pendulum rotation, head lag, arm flare |
| `DipsFigure` | 2 | Parallel bar, forward lean, lockout glow |
| `BurpeeFigure` | 8 | 12-keyframe sequence, 3 variants |
| `RunningFigure` | 1 | Biomechanical gait model, vertical bounce |
| `WalkingFigure` | 1 | Reduced stride, relaxed arms |
| `JumpropeFigure` | 1 | Jump physics, 3D Bézier rope |
| `CyclistFigure` | — | Pedaling IK (not exposed in sidebar UI) |

### Pre-Built Export Presets

`AnimationPreview.tsx` contains 21 named compositions at fixed BPMs (e.g. `PushupAnimation120_1_4`, `FullBurpeeAnimation90`). These are ready-to-use Remotion compositions for batch rendering.

### Video Overlay Components

For AI-generated video overlays (experimental):

| Component | Purpose |
|---|---|
| `VideoFigure` | BPM-synced video playback with dynamic `playbackRate` |
| `TimeRemappedVideo` | Frame-level 2-phase time remapping (hardcoded to a specific pull-up clip) |
| `VariableSpeedVideo` | Multi-scene speed ramps (hardcoded to a specific 13.53s clip) |
| `AiWorkoutBlock` | Full intro → workout sequence orchestrator |

> **Note:** `TimeRemappedVideo` and `VariableSpeedVideo` contain hardcoded frame boundaries for specific source videos. They'll need new frame maps if used with different footage.

## Adding a New Exercise

1. Create `src/remotion-components/NewExerciseFigure.tsx`
   - Import constants from `figureConstants.ts` and IK solver from `kinematics.ts`
   - Accept `BaseFigureProps` (extend if needed)
   - Use `useCurrentFrame()` and `useVideoConfig()` from Remotion

2. Add the animation wrapper in `AnimationPreview.tsx`:
   ```tsx
   export const NewExerciseAnimation: React.FC<{ bpm?: number }> = ({ bpm = 100 }) => {
     const { durationInFrames } = useVideoConfig();
     return (
       <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
         <Background />
         <NewExerciseFigure startFrame={0} bpm={bpm} top="15%" />
         <Metronome bpm={bpm} durationInFrames={durationInFrames} />
         <PreviewOverlay title="NEW EXERCISE" bpm={bpm} intensity="MID" repsToBeat="1-4" />
       </AbsoluteFill>
     );
   };
   ```

3. Register in `App.tsx`:
   - Add to the `WorkoutType` union in `src/types.ts`
   - Add config entry to the `WORKOUTS` array
   - Add the `case` in `renderAnimation()`

## TypeScript Notes

`tsconfig.app.json` excludes `src/remotion-components/` and `src/AnimationPreview.tsx` from type-checking. This is because Remotion components use patterns that conflict with strict mode settings. The excluded files still get bundled by Vite — they just skip `tsc` validation.
