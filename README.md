# BeatSpeed Training

An educational training site built around BPM-synced workout animations. Visitors learn what BeatSpeed Training is, browse workouts and programs reviewed by ITC experts, and train along to a metronome-driven animated figure. The product spec lives in `BeatSpeed_Training_Website_Build_Spec.md`; design specs and implementation plans live in `docs/superpowers/`.

## Quick Start

```bash
npm install
npm run dev       # → http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview   # preview production build
npm run lint      # oxlint
```

Deployed as a static site on Cloudflare Pages (`dist/`). There is no backend.

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Remotion Player 4** — renders frame-accurate 1080×1920 compositions inline
- **Web Audio API** — metronome with lookahead scheduling (no drift)
- **OxLint** — linting with React hooks / React Compiler rules

## Pages

Routing is a single `useState` in `App.tsx`, synced to the URL with `?page=` (no router library, no path routing).

| `page` | View | Notes |
|---|---|---|
| `home` (default) | `HomeView` | Hero + intro video, how it works, live demo, featured workout, learn cards, experts, podcast, MyBeatSpeed teaser |
| `learn` | `LearnView` | BPM, rhythm, pace education |
| `workouts` | `WorkoutsView` | Level / category filters, workouts + progressive programs |
| `workout-detail` | `WorkoutDetailView` | Needs `id` (e.g. `beginner-full-body`) |
| `program-detail` | `ProgramDetailView` | Needs `id` (e.g. `prog-pushup`) |
| `follow-along` | `FollowAlongView` | The workout player — metronome, animation, timer, prev/next. Hides navbar + footer |
| `completion` | `WorkoutCompletionView` | Post-workout summary |
| `experts` | `ExpertsView` | Expert cards, profile modal, booking modal |
| `playground` | `PlaygroundView` | Free-form: any exercise at any BPM |
| `mybeatspeed` | `MyBeatSpeedView` | Coming-soon placeholder |
| `legal` | `LegalView` | Privacy / terms / contact, chosen with `section` (placeholder copy) |

## URL Parameters

| Param | Values | Description |
|---|---|---|
| `page` | see table above | Which page to show |
| `id` / `workoutId` | workout or program id from `mockData.ts` | Detail pages and follow-along |
| `workout` | `pushups`, `pullups`, `abs`, `dips`, `burpees`, `running`, `walking`, `jumprope` | Exercise animation. Without `page`, opens follow-along |
| `bpm` | number | Starting tempo (follow-along defaults to 80) |
| `section` | `privacy`, `terms`, `contact` | Legal page section |

**Examples:** `?page=workout-detail&id=pushup-power` · `?workout=dips&bpm=120`

## Data

All content is static mock data in `src/data/mockData.ts`: `WORKOUTS_DATA`, `PROGRAMS_DATA`, `EXPERTS_DATA`, `EDUCATIONAL_DATA`, `PODCAST_DATA`. Expert photos are stock placeholders, podcasts have no audio yet, and the booking form only simulates a submit.

## Architecture

```
App.tsx                        ← page state + URL sync
  ├── components/              ← Navbar, Footer, cards, badges, BookingModal, PlaygroundEmbed
  ├── views/                   ← one file per page
  ├── data/mockData.ts         ← all site content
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

3. Register it:
   - Add to the `WorkoutType` union in `src/types.ts`
   - Add an entry to the `EXERCISES` array and a `case` in `renderAnimation()` in `src/components/PlaygroundEmbed.tsx`
   - Add the same `case` in `renderAnimation()` in `src/views/FollowAlongView.tsx`
   - Add an icon in `src/components/exerciseIcons.tsx`

## TypeScript Notes

`tsconfig.app.json` excludes `src/remotion-components/` and `src/AnimationPreview.tsx` from type-checking. This is because Remotion components use patterns that conflict with strict mode settings. The excluded files still get bundled by Vite — they just skip `tsc` validation.
