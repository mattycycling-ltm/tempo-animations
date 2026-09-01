import './App.css'
import { useMemo, useState } from 'react'
import { Player } from '@remotion/player'
import { useMetronome } from './useMetronome'
import type { WorkoutType, BurpeeVariant } from './types'
import {
  PushupAnimation,
  PullupAnimation,
  SitupAnimation,
  DipsAnimation,
  BurpeeAnimation,
  RunningAnimation,
  WalkingAnimation,
  JumpropeAnimation,
} from './AnimationPreview'

const WORKOUTS: { id: WorkoutType; label: string; defaultBpm: number; beatsPerRep: number }[] = [
  { id: 'pushups',  label: 'Push-ups',  defaultBpm: 120, beatsPerRep: 4 },
  { id: 'pullups',  label: 'Pull-ups',  defaultBpm: 90,  beatsPerRep: 4 },
  { id: 'abs',      label: 'Abs',       defaultBpm: 85,  beatsPerRep: 4 },
  { id: 'dips',     label: 'Dips',      defaultBpm: 70,  beatsPerRep: 2 },
  { id: 'burpees',  label: 'Burpees',   defaultBpm: 90,  beatsPerRep: 8 },
  { id: 'running',  label: 'Running',   defaultBpm: 130, beatsPerRep: 1 },
  { id: 'walking',  label: 'Walking',   defaultBpm: 95,  beatsPerRep: 1 },
  { id: 'jumprope', label: 'Jump Rope', defaultBpm: 130, beatsPerRep: 1 },
]

const FPS = 60
const REPS_TO_SHOW = 4

function App() {
  // ── Parse URL parameters for external control ──
  // Usage: ?workout=dips&bpm=120&beats=2&variant=FULL&metronome=on&controls=false
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), [])

  const urlWorkout = urlParams.get('workout') as WorkoutType | null
  const urlBpm = urlParams.get('bpm')
  const urlBeats = urlParams.get('beats')
  const urlVariant = urlParams.get('variant')?.toUpperCase() as BurpeeVariant | null
  const urlMetronome = urlParams.get('metronome')
  const hideControls = urlParams.get('controls') === 'false'

  const validWorkouts = WORKOUTS.map(w => w.id)
  const initialWorkout: WorkoutType = urlWorkout && validWorkouts.includes(urlWorkout) ? urlWorkout : 'pushups'

  const [workoutType, setWorkoutType] = useState<WorkoutType>(initialWorkout)

  // Per-workout BPM state, seeded from defaults (URL bpm overrides the initial workout's default)
  const [bpmState, setBpmState] = useState<Record<WorkoutType, number>>(() => {
    const defaults = Object.fromEntries(WORKOUTS.map(w => [w.id, w.defaultBpm])) as Record<WorkoutType, number>
    if (urlBpm) {
      const parsed = Number(urlBpm)
      if (parsed >= 50 && parsed <= 200) defaults[initialWorkout] = parsed
    }
    return defaults
  })

  // Exercise-specific sub-options
  const [pushupBeats, setPushupBeats] = useState<2 | 4>(
    urlBeats === '2' ? 2 : urlBeats === '4' ? 4 : 4
  )
  const [runningBeats, setRunningBeats] = useState<1 | 2>(
    urlBeats === '2' ? 2 : urlBeats === '1' ? 1 : 1
  )
  const [burpeeVariant, setBurpeeVariant] = useState<BurpeeVariant>(
    urlVariant && ['SIMPLE', 'MODERATE', 'FULL'].includes(urlVariant) ? urlVariant : 'FULL'
  )

  const currentBpm = bpmState[workoutType]
  const currentWorkout = WORKOUTS.find(w => w.id === workoutType)!

  // Metronome tick
  const [tickEnabled, setTickEnabled] = useState(urlMetronome === 'on')

  // Effective beats-per-rep for this selection (drives loop length)
  const effectiveBeatsPerRep =
    workoutType === 'pushups' ? pushupBeats
    : workoutType === 'running' ? runningBeats
    : currentWorkout.beatsPerRep

  useMetronome({ bpm: currentBpm, enabled: tickEnabled, beatsPerRep: effectiveBeatsPerRep })

  // durationInFrames = exactly N reps at current BPM — this is what drives loop accuracy
  // Formula: frames_per_beat * beats_per_rep * reps
  const durationInFrames = useMemo(() => {
    const framesPerBeat = FPS * (60 / currentBpm)
    return Math.round(framesPerBeat * effectiveBeatsPerRep * REPS_TO_SHOW)
  }, [currentBpm, effectiveBeatsPerRep])

  const handleBpmChange = (newBpm: number) =>
    setBpmState(prev => ({ ...prev, [workoutType]: newBpm }))

  // Range thumb fill % for the custom CSS gradient track
  const sliderPct = `${((currentBpm - 50) / (200 - 50)) * 100}%`

  const renderAnimation = () => {
    switch (workoutType) {
      case 'pullups':  return <PullupAnimation bpm={currentBpm} />
      case 'abs':      return <SitupAnimation bpm={currentBpm} />
      case 'dips':     return <DipsAnimation bpm={currentBpm} />
      case 'burpees':
        return (
          <BurpeeAnimation
            bpm={currentBpm}
            variant={burpeeVariant}
            title={`${burpeeVariant} BURPEES`}
            intensity={currentBpm <= 80 ? 'LOW' : currentBpm <= 110 ? 'MID' : 'HIGH'}
          />
        )
      case 'running':  return <RunningAnimation bpm={currentBpm} beatsPerRep={runningBeats} />
      case 'walking':  return <WalkingAnimation bpm={currentBpm} />
      case 'jumprope': return <JumpropeAnimation bpm={currentBpm} />
      case 'pushups':
      default:         return <PushupAnimation bpm={currentBpm} beatsPerRep={pushupBeats} />
    }
  }

  return (
    <div className="app">

      {/* ── Settings sidebar ── */}
      {!hideControls && (
      <aside className="settings">
        <h2>Tempo Animations</h2>

        {/* BPM control */}
        <div className="bpm-section">
          <p className="section-label">Tempo</p>
          <div className="bpm-display">
            <span className="bpm-number">{currentBpm}</span>
            <span className="bpm-unit">BPM</span>
          </div>
          <input
            className="bpm-input"
            type="range"
            min={50}
            max={200}
            value={currentBpm}
            style={{ '--pct': sliderPct } as React.CSSProperties}
            onChange={e => handleBpmChange(Number(e.target.value))}
          />
        </div>

        {/* Metronome audio tick control */}
        <div>
          <p className="section-label">Metronome Sound</p>
          <div className="toggle-group">
            <button
              className={`toggle-btn${tickEnabled ? ' active' : ''}`}
              onClick={() => setTickEnabled(true)}
            >
              🔊 On
            </button>
            <button
              className={`toggle-btn${!tickEnabled ? ' active' : ''}`}
              onClick={() => setTickEnabled(false)}
            >
              🔇 Off
            </button>
          </div>
        </div>

        {/* Workout selector */}
        {/* Pushup cadence */}
        {workoutType === 'pushups' && (
          <div>
            <p className="section-label">Cadence</p>
            <div className="toggle-group">
              <button className={`toggle-btn${pushupBeats === 4 ? ' active' : ''}`} onClick={() => setPushupBeats(4)}>
                4 beats / rep
              </button>
              <button className={`toggle-btn${pushupBeats === 2 ? ' active' : ''}`} onClick={() => setPushupBeats(2)}>
                2 beats / rep
              </button>
            </div>
          </div>
        )}

        {/* Running cadence */}
        {workoutType === 'running' && (
          <div>
            <p className="section-label">Cadence</p>
            <div className="toggle-group">
              <button className={`toggle-btn${runningBeats === 1 ? ' active' : ''}`} onClick={() => setRunningBeats(1)}>
                1 beat / step
              </button>
              <button className={`toggle-btn${runningBeats === 2 ? ' active' : ''}`} onClick={() => setRunningBeats(2)}>
                2 beats / step
              </button>
            </div>
          </div>
        )}

        {/* Burpee variant */}
        {workoutType === 'burpees' && (
          <div>
            <p className="section-label">Variant</p>
            <div className="toggle-group">
              {(['SIMPLE', 'MODERATE', 'FULL'] as BurpeeVariant[]).map(v => (
                <button
                  key={v}
                  className={`toggle-btn${burpeeVariant === v ? ' active' : ''}`}
                  onClick={() => setBurpeeVariant(v)}
                >
                  {v[0] + v.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Workout selector */}
        <div>
          <p className="section-label">Exercise</p>
          <div className="workout-grid">
            {WORKOUTS.map(w => (
              <button
                key={w.id}
                className={`workout-btn${workoutType === w.id ? ' active' : ''}`}
                onClick={() => setWorkoutType(w.id)}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
      </aside>
      )}

      {/* ── Player area ── */}
      <main className="player-area">
        <div className="player-wrap">
          <Player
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
      </main>

    </div>
  )
}

export default App
