# BeatSpeed Training Guide

A single, step-by-step page that explains **training to the beat**. It is shown inside the **MyBeatSpeed** app (loaded in a webview), so it has no navigation, footer or other pages.

Written for everyone, including older users: 20px body text, high contrast, 56px+ buttons, plain words ("beats per minute" is always spelled out), no sound until the user taps for it, and a Pause button on the moving demo.

## Quick Start

```bash
npm install
npm run dev       # → http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview   # preview production build
npm run lint      # oxlint
```

Static site (`dist/`) — deploy anywhere (currently Cloudflare Pages) and point the app's webview at it. No backend, no routing.

## The page

`src/guide/GuidePage.tsx`, top to bottom:

| Section | What it does |
|---|---|
| Top bar | Sticky; shows "Step N of 5" and a 5-part progress bar as you scroll |
| Intro + video | "Train to the beat." and the 1-minute intro video (tap to play) |
| Steps overview | Five big tappable rows that jump to each step, plus "Start with step 1" |
| 1 · Music has a beat | A pulsing 1-2-3-4 count at 60 BPM, "Hear the beat", and a **tap-along pad** that says *On the beat / A little early / A little late* (4 in a row = success) |
| 2 · Move on the beat | Pick one of 8 workouts (grid or ‹ › arrows), watch it move, see each beat light up, change speed without the figure jumping, optional beat sound |
| 3 · The beat sets your speed | Slow / Steady / Fast (70 / 90 / 110 BPM): tap a row to hear it |
| 4 · Find your pace | **Pace finder**: march in place to a beat, answer Too hard / Just right / Too easy until it fits |
| 5 · Stay safe | Form first, stop if unwell, check with a doctor |
| MyBeatSpeed | Bring the beat to your own music |

Every step ends with a big "Next: step N" button. Sections fade in as they scroll into view.

**Smoothness rules:** only one beat sound plays at a time (starting one stops the others and pauses the video); every beat and animation pauses when it is off screen or the app is in the background; clicks are scheduled on the Web Audio clock so they stay exact; `prefers-reduced-motion` turns off movement effects. The Step 2 demo (`ExerciseDemo.tsx`, with Remotion) is lazy-loaded so the top of the page appears immediately.

### Files

```
src/guide/
  GuidePage.tsx        ← the page: top bar, steps, next buttons, scroll reveal
  BeatParts.tsx        ← Step 1 tap-along, Step 3 speeds, Step 4 pace finder
  ExerciseDemo.tsx     ← Step 2: picker, Remotion Player, beat count, speed, sound (locked to the Player's frames)
  DemoComposition.tsx  ← figure-only composition (no HUD text), MyBeatSpeed colors
  exercises.ts         ← the 8 workouts: beat words, speed ranges, framing
  useBeatClock.ts      ← beat clock + tap timing, useInView, smooth scroll helper
  beatAudio.ts         ← shared AudioContext, scheduled clicks, one-sound-at-a-time, page visibility
  guide.css            ← all styles and brand tokens
src/remotion-components/ ← the stick-figure animation engine (shared with YouTube renders)
public/videos/beatspeed-intro-720.mp4  ← intro video used by the page (3 MB, 720p)
public/mbs-mark.png    ← MyBeatSpeed logo mark
```

### Editing content

- **Workouts:** `src/guide/exercises.ts`. The beat words (e.g. Down · Down · Up · Up) follow the timing coded in each `*Figure.tsx`, so change them together. `frame.top` / `frame.scale` position the figure inside its 1080×1080 square.
- **Copy:** directly in `GuidePage.tsx`.
- **Video:** replace `public/videos/beatspeed-intro-720.mp4` and the poster `beatspeed-intro-poster.jpg`. To re-encode a new master:
  ```bash
  ffmpeg -i master.mp4 -vf scale=1280:-2 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k public/videos/beatspeed-intro-720.mp4
  ```

### Brand

MyBeatSpeed tokens live at the top of `guide.css`: magenta `#E12ED2` on black, cards `#0D0D0F`, Inter. Text and button shades were picked to pass WCAG AA contrast (`--accent-text` for magenta text, `--accent-strong` behind white text).

The figures take their colors from `FigureThemeContext` (`figureConstants.ts`). The default keeps the original YouTube look (cyan glow, red accents); `DemoComposition` wraps them in MyBeatSpeed magenta. YouTube renders via `AnimationPreview.tsx` are unaffected.

## Animation engine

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
   - Add a `case` in `Figure` in `src/guide/DemoComposition.tsx`
   - Add an entry (beat words, BPM range, framing) to `src/guide/exercises.ts` and an icon in `ExerciseDemo.tsx`

## TypeScript Notes

`tsconfig.app.json` excludes `src/remotion-components/` and `src/AnimationPreview.tsx` from type-checking. This is because Remotion components use patterns that conflict with strict mode settings. The excluded files still get bundled by Vite — they just skip `tsc` validation.
