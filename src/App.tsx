import './App.css'
import { useMemo, useState, useRef } from 'react'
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

const WALKING_BPMS = [70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98];
const RUNNING_BPMS = [70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83];
const JUMPROPE_BPMS = [70, 71, 72, 73, 74, 75, 99, 100, 101, 102, 103, 104, 105, 106, 107];
const STRENGTH_BPMS = [75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99];
const ABS_BPMS = [71, 75, 79, 83, 87, 91, 95, 99, 103, 107];

const WORKOUTS: { 
  id: WorkoutType; 
  label: string; 
  defaultBpm: number; 
  beatsPerRep: number; 
  allowedBpms: number[];
}[] = [
  { id: 'pushups',  label: 'Push-ups',  defaultBpm: 80, beatsPerRep: 4, allowedBpms: STRENGTH_BPMS },
  { id: 'pullups',  label: 'Pull-ups',  defaultBpm: 90, beatsPerRep: 4, allowedBpms: STRENGTH_BPMS },
  { id: 'abs',      label: 'Abs',       defaultBpm: 87, beatsPerRep: 4, allowedBpms: ABS_BPMS },
  { id: 'dips',     label: 'Dips',      defaultBpm: 75, beatsPerRep: 2, allowedBpms: STRENGTH_BPMS },
  { id: 'burpees',  label: 'Burpees',   defaultBpm: 90, beatsPerRep: 8, allowedBpms: STRENGTH_BPMS },
  { id: 'running',  label: 'Running',   defaultBpm: 75, beatsPerRep: 1, allowedBpms: RUNNING_BPMS },
  { id: 'walking',  label: 'Walking',   defaultBpm: 84, beatsPerRep: 1, allowedBpms: WALKING_BPMS },
  { id: 'jumprope', label: 'Jump Rope', defaultBpm: 100, beatsPerRep: 1, allowedBpms: JUMPROPE_BPMS },
]

function CustomSelect<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (val: T) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((o) => o.value === value) || { label: `${value} BPM (Custom)`, value };

  return (
    <div
      className="custom-select-container"
      tabIndex={0}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsOpen(false);
        }
      }}
    >
      <div className="custom-select-trigger" onClick={() => setIsOpen(!isOpen)}>
        <span>{selectedOption?.label}</span>
        <svg
          className={`custom-select-icon ${isOpen ? 'open' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
        </svg>
      </div>
      {isOpen && (
        <div className="custom-select-dropdown">
          {options.map((opt) => (
            <div
              key={opt.value}
              className={`custom-select-option ${opt.value === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const [tickEnabled, setTickEnabled] = useState(urlMetronome !== 'off')

  const currentBpm = bpmState[workoutType]
  const currentWorkout = WORKOUTS.find(w => w.id === workoutType)!

  const effectiveBeatsPerRep =
    workoutType === 'pushups' ? pushupBeats
    : workoutType === 'running' ? runningBeats
    : currentWorkout.beatsPerRep

  const [started, setStarted] = useState(hideControls)

  const playerRef = useRef<import('@remotion/player').PlayerRef>(null)

  useMetronome({ 
    bpm: currentBpm, 
    enabled: started && tickEnabled, 
    beatsPerRep: effectiveBeatsPerRep,
    playerRef,
    fps: FPS
  })

  const durationInFrames = useMemo(() => {
    const framesPerBeat = FPS * (60 / currentBpm)
    return Math.round(framesPerBeat * effectiveBeatsPerRep * REPS_TO_SHOW)
  }, [currentBpm, effectiveBeatsPerRep])

  const handleBpmChange = (newBpm: number) =>
    setBpmState(prev => ({ ...prev, [workoutType]: newBpm }))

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

  if (!started) {
    return (
      <div style={{
        position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: 'white',
        zIndex: 100, fontFamily: 'sans-serif'
      }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', textAlign: 'center' }}>Tempo Animations</h1>
        <p style={{ marginBottom: '32px', color: '#94a3b8', fontSize: '1.2rem', textAlign: 'center' }}>Select your workout to begin</p>
        
        <div style={{ width: '300px', marginBottom: '40px' }}>
          <p className="section-label" style={{ textAlign: 'left', marginBottom: '8px' }}>Exercise</p>
          <CustomSelect
            value={workoutType}
            onChange={(val) => setWorkoutType(val)}
            options={WORKOUTS.map(w => ({ label: w.label, value: w.id }))}
          />
        </div>
        
        <button 
          style={{
            padding: '16px 48px', fontSize: '1.2rem', background: '#10b981', color: 'white', 
            border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)', transition: 'transform 0.1s, background 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#059669'}
          onMouseLeave={e => e.currentTarget.style.background = '#10b981'}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          onClick={() => setStarted(true)}
        >
          Start Workout
        </button>
      </div>
    )
  }

  return (
    <div className="app">

      {/* ── Settings sidebar ── */}
      {!hideControls && (
      <aside className="settings">
        <h2>Tempo Animations</h2>

        {/* Workout selector */}
        <div style={{ marginBottom: '16px' }}>
          <p className="section-label">Exercise</p>
          <CustomSelect
            value={workoutType}
            onChange={(val) => setWorkoutType(val)}
            options={WORKOUTS.map(w => ({ label: w.label, value: w.id }))}
          />
        </div>

        {/* Pushup cadence */}
        {workoutType === 'pushups' && (
          <div style={{ marginBottom: '16px' }}>
            <p className="section-label">Cadence</p>
            <CustomSelect
              value={pushupBeats}
              onChange={(val) => setPushupBeats(val)}
              options={[
                { label: '4 beats / rep', value: 4 },
                { label: '2 beats / rep', value: 2 },
              ]}
            />
          </div>
        )}

        {/* Running cadence */}
        {workoutType === 'running' && (
          <div style={{ marginBottom: '16px' }}>
            <p className="section-label">Cadence</p>
            <CustomSelect
              value={runningBeats}
              onChange={(val) => setRunningBeats(val)}
              options={[
                { label: '1 beat / step', value: 1 },
                { label: '2 beats / step', value: 2 },
              ]}
            />
          </div>
        )}

        {/* Burpee variant */}
        {workoutType === 'burpees' && (
          <div style={{ marginBottom: '16px' }}>
            <p className="section-label">Variant</p>
            <CustomSelect
              value={burpeeVariant}
              onChange={(val) => setBurpeeVariant(val)}
              options={(['SIMPLE', 'MODERATE', 'FULL'] as BurpeeVariant[]).map(v => ({
                label: v[0] + v.slice(1).toLowerCase(),
                value: v
              }))}
            />
          </div>
        )}

        {/* Metronome audio tick control */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', marginTop: '16px' }}>
          <p className="section-label" style={{ margin: 0 }}>Metronome Sound</p>
          <button
            onClick={() => setTickEnabled(!tickEnabled)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              color: tickEnabled ? '#10b981' : '#606078',
              transition: 'transform 0.1s, color 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title={tickEnabled ? "Mute metronome" : "Unmute metronome"}
          >
            {tickEnabled ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
              </svg>
            )}
          </button>
        </div>

        {/* BPM control */}
        <div className="bpm-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p className="section-label" style={{ margin: 0 }}>Tempo</p>
          </div>
          
          <div className="bpm-display" style={{ marginBottom: '8px' }}>
            <span className="bpm-number">{currentBpm}</span>
            <span className="bpm-unit">BPM</span>
          </div>

          <CustomSelect
            value={currentBpm}
            onChange={(val) => handleBpmChange(val)}
            options={currentWorkout.allowedBpms.map(bpm => ({
              label: `${bpm} BPM`,
              value: bpm
            }))}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
            <input
              className="bpm-input"
              type="range"
              min={70}
              max={180}
              step={1}
              value={currentBpm}
              style={{ '--pct': `${((Math.max(70, Math.min(180, currentBpm)) - 70) / (180 - 70)) * 100}%` } as React.CSSProperties}
              onChange={e => handleBpmChange(Number(e.target.value))}
            />
          </div>
        </div>
      </aside>
      )}

      {/* ── Player area ── */}
      <main className="player-area">
        <div className="player-wrap">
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
      </main>

    </div>
  )
}

export default App
