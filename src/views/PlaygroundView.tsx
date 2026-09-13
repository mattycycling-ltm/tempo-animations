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

const EXERCISES: { id: WorkoutType; label: string; defaultBpm: number; minBpm: number; maxBpm: number; beatsPerRep: number }[] = [
  { id: 'pushups',  label: 'Push-ups',  defaultBpm: 120, minBpm: 50, maxBpm: 160, beatsPerRep: 4 },
  { id: 'pullups',  label: 'Pull-ups',  defaultBpm: 90,  minBpm: 40, maxBpm: 130, beatsPerRep: 4 },
  { id: 'abs',      label: 'Abs',       defaultBpm: 85,  minBpm: 40, maxBpm: 120, beatsPerRep: 4 },
  { id: 'dips',     label: 'Dips',      defaultBpm: 70,  minBpm: 40, maxBpm: 100, beatsPerRep: 2 },
  { id: 'burpees',  label: 'Burpees',   defaultBpm: 90,  minBpm: 50, maxBpm: 140, beatsPerRep: 8 },
  { id: 'running',  label: 'Running',   defaultBpm: 130, minBpm: 60, maxBpm: 200, beatsPerRep: 1 },
  { id: 'walking',  label: 'Walking',   defaultBpm: 95,  minBpm: 50, maxBpm: 140, beatsPerRep: 1 },
  { id: 'jumprope', label: 'Jump Rope', defaultBpm: 130, minBpm: 80, maxBpm: 200, beatsPerRep: 1 },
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

  const handleExerciseChange = (newType: WorkoutType) => {
    setWorkoutType(newType);
    const ex = EXERCISES.find(e => e.id === newType)!;
    setBpmState(prev => ({
      ...prev,
      [newType]: Math.min(ex.maxBpm, Math.max(ex.minBpm, prev[newType])),
    }));
  };

  const handleBpmChange = (newBpm: number) =>
    setBpmState(prev => ({ ...prev, [workoutType]: newBpm }));

  const sliderPct = `${((currentBpm - currentExercise.minBpm) / (currentExercise.maxBpm - currentExercise.minBpm)) * 100}%`;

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
            onClick={() => handleExerciseChange(ex.id)}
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
          {/* Exercise dropdown */}
          <div className="playground-control-group">
            <span className="playground-section-label">Exercise</span>
            <select
              className="playground-exercise-select"
              value={workoutType}
              onChange={e => handleExerciseChange(e.target.value as WorkoutType)}
            >
              {EXERCISES.map(ex => (
                <option key={ex.id} value={ex.id}>{ex.label}</option>
              ))}
            </select>
          </div>

          {/* BPM */}
          <div className="playground-control-group">
            <span className="playground-section-label">Tempo</span>
            <div className="playground-bpm-display">
              <span className="playground-bpm-number">{currentBpm}</span>
              <span className="playground-bpm-unit">BPM</span>
            </div>
            <input
              type="range"
              min={currentExercise.minBpm}
              max={currentExercise.maxBpm}
              value={currentBpm}
              onChange={e => handleBpmChange(Number(e.target.value))}
              className="playground-bpm-slider"
              style={{ '--pct': sliderPct } as React.CSSProperties}
            />
            <div className="playground-slider-range-labels">
              <span>{currentExercise.minBpm}</span>
              <span>{currentExercise.maxBpm}</span>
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
