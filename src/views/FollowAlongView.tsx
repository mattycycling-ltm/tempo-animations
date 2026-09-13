import { useState, useRef, useEffect, useMemo } from 'react';
import type { PageView } from '../components/Navbar';
import type { WorkoutType, BurpeeVariant } from '../types';
import type { ExpertData } from '../data/mockData';
import { Player } from '@remotion/player';
import { useMetronome } from '../useMetronome';
import { WORKOUTS_DATA, EXPERTS_DATA } from '../data/mockData';
import { BookingModal } from '../components/BookingModal';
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

interface FollowAlongViewProps {
  workoutTypeParam?: WorkoutType;
  bpmParam?: number;
  workoutIdParam?: string;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function FollowAlongView({
  workoutTypeParam = 'pushups',
  bpmParam = 80,
  workoutIdParam,
  onNavigate,
}: FollowAlongViewProps) {
  const workoutData = WORKOUTS_DATA.find((w) => w.id === workoutIdParam);
  const sessionExpert = workoutData?.expertId
    ? EXPERTS_DATA.find(e => e.id === workoutData.expertId) ?? null
    : null;
  const exercises = workoutData?.exercises || [
    { name: 'Calibrated Rhythm Session', workoutType: workoutTypeParam, bpm: bpmParam, reps: 10 },
  ];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentExercise = exercises[currentStepIndex] || exercises[0];

  const workoutType = currentExercise.workoutType || workoutTypeParam;
  const [userBpmOverride, setUserBpmOverride] = useState<number | null>(null);
  const bpm = userBpmOverride !== null ? userBpmOverride : (currentExercise.bpm || bpmParam);

  const [tickEnabled, setTickEnabled] = useState(true);
  const [pushupBeats] = useState<2 | 4>(4);
  const [runningBeats] = useState<1 | 2>(1);
  const burpeeVariant: BurpeeVariant = currentExercise.burpeeVariant || 'FULL';
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showCheckModal, setShowCheckModal] = useState(false);
  const [bookingExpert, setBookingExpert] = useState<ExpertData | null>(null);

  const playerRef = useRef<import('@remotion/player').PlayerRef>(null);

  // Workout timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const effectiveBeatsPerRep =
    workoutType === 'pushups' ? pushupBeats : workoutType === 'running' ? runningBeats : 4;

  useMetronome({
    bpm,
    enabled: isPlaying && tickEnabled,
    beatsPerRep: effectiveBeatsPerRep,
    playerRef,
    fps: FPS,
  });

  const durationInFrames = useMemo(() => {
    const framesPerBeat = FPS * (60 / bpm);
    return Math.round(framesPerBeat * effectiveBeatsPerRep * REPS_TO_SHOW);
  }, [bpm, effectiveBeatsPerRep]);

  const renderAnimation = () => {
    switch (workoutType) {
      case 'pullups':
        return <PullupAnimation bpm={bpm} />;
      case 'abs':
        return <SitupAnimation bpm={bpm} />;
      case 'dips':
        return <DipsAnimation bpm={bpm} />;
      case 'burpees':
        return (
          <BurpeeAnimation
            bpm={bpm}
            variant={burpeeVariant}
            title={`${burpeeVariant} BURPEES`}
            intensity={bpm <= 80 ? 'LOW' : bpm <= 110 ? 'MID' : 'HIGH'}
          />
        );
      case 'running':
        return <RunningAnimation bpm={bpm} beatsPerRep={runningBeats} />;
      case 'walking':
        return <WalkingAnimation bpm={bpm} />;
      case 'jumprope':
        return <JumpropeAnimation bpm={bpm} />;
      case 'pushups':
      default:
        return <PushupAnimation bpm={bpm} beatsPerRep={pushupBeats} />;
    }
  };

  const handleNextStep = () => {
    setShowCheckModal(true);
  };

  const handleConfirmNext = () => {
    setShowCheckModal(false);
    setUserBpmOverride(null);
    if (currentStepIndex < exercises.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      finishWorkout();
    }
  };

  const handlePrevStep = () => {
    setUserBpmOverride(null);
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const finishWorkout = () => {
    onNavigate('completion', {
      workoutTitle: workoutData?.title || 'BeatSpeed Workout',
      duration: `${Math.max(1, Math.round(elapsedSeconds / 60))} MIN`,
      exercisesCount: String(exercises.length),
      bpm: String(bpm),
    });
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="page-view follow-along-view">
      {/* Top Glassmorphic Session Bar */}
      <div className="follow-top-bar">
        <button className="btn-apple-exit" onClick={() => onNavigate('workouts')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
          <span>Exit Session</span>
        </button>

        <div className="session-progress-info">
          <span className="step-counter">
            MOVEMENT {currentStepIndex + 1} OF {exercises.length}
          </span>
          <h2 className="current-exercise-title">{currentExercise.name}</h2>
        </div>

        <div className="session-timer-box">
          <span className="timer-label">ELAPSED</span>
          <span className="timer-val">{formatTimer(elapsedSeconds)}</span>
        </div>
      </div>

      {/* Roadmap Progress Bar */}
      {exercises.length > 1 && (
        <div className="workout-roadmap-bar">
          {exercises.map((ex, i) => (
            <div key={i} className="roadmap-step">
              <div className={`roadmap-node ${i < currentStepIndex ? 'done' : i === currentStepIndex ? 'active' : ''}`}>
                {i < currentStepIndex ? (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <span>{i + 1}</span>
                )}
                <span className="roadmap-node-label">
                  {ex.name.split(' ').slice(-1)[0]}
                </span>
              </div>
              {i < exercises.length - 1 && (
                <div className={`roadmap-connector ${i < currentStepIndex ? 'done' : ''}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main Studio Viewport */}
      <div className="follow-main-container">
        {/* Left/Main Player Viewport */}
        <div className="follow-player-box">
          <div className="player-viewport-bezel">
            <Player
              ref={playerRef}
              key={`${workoutType}-${bpm}-${currentStepIndex}`}
              component={renderAnimation}
              durationInFrames={durationInFrames}
              compositionWidth={1080}
              compositionHeight={1920}
              fps={FPS}
              autoPlay={isPlaying}
              loop
              acknowledgeRemotionLicense
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        {/* Right Session Control Dock */}
        <div className="follow-sidebar">
          {/* Expert Trainer Card — only for branded workouts */}
          {sessionExpert && (
            <div className="sidebar-card">
              <span className="control-label">YOUR TRAINER</span>
              <div className="expert-session-profile">
                <img
                  src={sessionExpert.avatarUrl}
                  alt={sessionExpert.name}
                  className="expert-session-avatar"
                />
                <div>
                  <p className="expert-session-name">{sessionExpert.name}</p>
                  <p className="expert-session-cert">{sessionExpert.certification}</p>
                </div>
              </div>
              <blockquote className="expert-session-quote">
                "{sessionExpert.philosophy.length > 90 ? sessionExpert.philosophy.slice(0, 90) + '…' : sessionExpert.philosophy}"
              </blockquote>
              <button
                className="btn-apple-pill-secondary btn-sm w-full mt-3"
                onClick={() => setBookingExpert(sessionExpert)}
              >
                Book a Session
              </button>
            </div>
          )}

          {/* BPM Card */}
          <div className="sidebar-card bpm-control-card">
            <div className="flex justify-between items-center mb-1">
              <span className="control-label mb-0">LIVE CADENCE</span>
              {userBpmOverride !== null && (
                <span className="hud-live-tag">ADJUSTED</span>
              )}
            </div>

            <div className="bpm-big-display">
              <span className="bpm-num">{bpm}</span>
              <span className="bpm-unit">BPM</span>
            </div>

            <div className="bpm-quick-btns mt-4">
              <button className="btn-bpm-step" onClick={() => setUserBpmOverride(Math.max(50, bpm - 2))}>-2</button>
              <button className="btn-bpm-step" onClick={() => setUserBpmOverride(Math.max(50, bpm - 1))}>-1</button>
              <button className="btn-bpm-step" onClick={() => setUserBpmOverride(Math.min(180, bpm + 1))}>+1</button>
              <button className="btn-bpm-step" onClick={() => setUserBpmOverride(Math.min(180, bpm + 2))}>+2</button>
            </div>
          </div>

          {/* Audio Metronome Pill */}
          <div className="sidebar-card flex justify-between items-center">
            <div>
              <span className="control-label mb-0">METRONOME SOUND</span>
              <p className="text-xs text-slate-400 mt-1">Acoustic tempo pulses</p>
            </div>
            <button
              className={`btn-sound-toggle ${tickEnabled ? 'on' : 'off'}`}
              onClick={() => setTickEnabled(!tickEnabled)}
            >
              {tickEnabled ? 'Audio Active' : 'Muted'}
            </button>
          </div>

          {/* Cadence Instruction */}
          <div className="sidebar-card">
            <span className="control-label">TEMPO CUE</span>
            <p className="cadence-callout">
              {currentExercise.cadence || 'Follow the beat'}
            </p>
            {currentExercise.reps && (
              <p className="text-xs text-slate-400 mt-2 font-mono">TARGET: {currentExercise.reps} REPETITIONS</p>
            )}
          </div>

          {/* Session Actions Dock */}
          <div className="sidebar-card actions-card mt-auto">
            {/* Pause / Resume */}
            <button
              className={`session-play-btn w-full ${isPlaying ? '' : 'paused'}`}
              onClick={() => {
                if (isPlaying) {
                  playerRef.current?.pause();
                  setIsPlaying(false);
                } else {
                  playerRef.current?.play();
                  setIsPlaying(true);
                }
              }}
            >
              {isPlaying ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1"/>
                    <rect x="14" y="4" width="4" height="16" rx="1"/>
                  </svg>
                  Pause
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                  Resume
                </>
              )}
            </button>

            {/* Prev / Next navigation */}
            <div className="session-nav-row">
              <button
                className="session-nav-btn session-nav-prev"
                onClick={handlePrevStep}
                disabled={currentStepIndex === 0}
                aria-label="Previous exercise"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
              </button>
              <button className="session-nav-btn session-nav-next" onClick={handleNextStep}>
                {currentStepIndex < exercises.length - 1 ? 'Next Movement' : 'Finish Session'}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Completion Check Modal */}
      {showCheckModal && (
        <div className="completion-check-backdrop">
          <div className="completion-check-card">
            <div className="completion-check-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="completion-check-title">
              {currentStepIndex < exercises.length - 1
                ? `${currentExercise.name} done?`
                : 'Ready to finish the session?'}
            </h3>
            {currentExercise.reps && (
              <p className="completion-check-target">
                Target: {currentExercise.reps} reps · {bpm} BPM
              </p>
            )}
            {currentExercise.durationSeconds && (
              <p className="completion-check-target">
                Duration: {Math.round(currentExercise.durationSeconds / 60)} min · {bpm} BPM
              </p>
            )}
            <div className="completion-check-actions">
              <button className="btn-apple-pill-primary w-full" onClick={handleConfirmNext}>
                {currentStepIndex < exercises.length - 1 ? '✓ Done — Next Exercise' : '✓ Complete Session'}
              </button>
              <button className="btn-apple-pill-secondary w-full" onClick={() => setShowCheckModal(false)}>
                ↺ Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        expert={bookingExpert}
        open={bookingExpert !== null}
        onClose={() => setBookingExpert(null)}
      />
    </div>
  );
}
