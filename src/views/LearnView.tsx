import { useState, useMemo } from 'react';
import type { PageView } from '../components/Navbar';
import { Player } from '@remotion/player';
import {
  PushupAnimation,
  RunningAnimation,
  JumpropeAnimation,
  SitupAnimation,
} from '../AnimationPreview';

interface LearnViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function LearnView({ onNavigate }: LearnViewProps) {
  const [demoWorkout, setDemoWorkout] = useState<'pushups' | 'running' | 'jumprope' | 'abs'>('pushups');
  const [demoBpm, setDemoBpm] = useState<number>(90);

  const demoBeatsPerRep = demoWorkout === 'running' || demoWorkout === 'jumprope' ? 1 : 4;
  const durationInFrames = useMemo(() => {
    const framesPerBeat = 60 * (60 / demoBpm);
    return Math.round(framesPerBeat * demoBeatsPerRep * 4);
  }, [demoBpm, demoBeatsPerRep]);

  const paceLabel = useMemo(() => {
    if (demoBpm <= 80) return 'Slow & controlled pace — great for strength and focus';
    if (demoBpm <= 100) return 'Moderate pace — comfortable and steady for most workouts';
    return 'Fast pace — higher intensity for cardio and quick movement';
  }, [demoBpm]);

  const renderDemoAnimation = () => {
    switch (demoWorkout) {
      case 'running':
        return <RunningAnimation bpm={demoBpm} beatsPerRep={1} />;
      case 'jumprope':
        return <JumpropeAnimation bpm={demoBpm} />;
      case 'abs':
        return <SitupAnimation bpm={demoBpm} />;
      case 'pushups':
      default:
        return <PushupAnimation bpm={demoBpm} beatsPerRep={4} />;
    }
  };

  return (
    <div className="page-view learn-view">
      {/* ── Simple, Clean Hero ── */}
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">How It Works</span>
        <h1 className="apple-hero-headline">Train to the beat.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Instead of just listening to music in the background, the beat guides your movement.
          Every beat gives you a steady pace so you don't rush or burn out early.
        </p>
      </section>

      {/* ── Core Interactive Player Showcase ── */}
      <section className="simple-player-card mt-8">
        <div className="simple-player-grid">
          {/* Animation Viewport */}
          <div className="simple-viewport-box">
            <div className="simple-bezel">
              <Player
                key={`${demoWorkout}-${demoBpm}`}
                component={renderDemoAnimation}
                durationInFrames={durationInFrames}
                compositionWidth={1080}
                compositionHeight={1920}
                fps={60}
                autoPlay
                loop
                acknowledgeRemotionLicense
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </div>

          {/* Simple Controls */}
          <div className="simple-controls-box">
            <div>
              <span className="simple-label">CHOOSE AN EXERCISE</span>
              <div className="simple-pill-group mt-2">
                <button
                  className={`simple-pill ${demoWorkout === 'pushups' ? 'active' : ''}`}
                  onClick={() => setDemoWorkout('pushups')}
                >
                  Push-ups
                </button>
                <button
                  className={`simple-pill ${demoWorkout === 'running' ? 'active' : ''}`}
                  onClick={() => setDemoWorkout('running')}
                >
                  Running
                </button>
                <button
                  className={`simple-pill ${demoWorkout === 'jumprope' ? 'active' : ''}`}
                  onClick={() => setDemoWorkout('jumprope')}
                >
                  Jump Rope
                </button>
                <button
                  className={`simple-pill ${demoWorkout === 'abs' ? 'active' : ''}`}
                  onClick={() => setDemoWorkout('abs')}
                >
                  Abs
                </button>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex justify-between items-baseline mb-2">
                <span className="simple-label mb-0">TEMPO (SPEED)</span>
                <span className="text-2xl font-extrabold text-emerald-400">{demoBpm} <span className="text-sm font-normal text-slate-400">BPM</span></span>
              </div>

              {/* 3 Quick Buttons */}
              <div className="simple-speed-presets">
                <button
                  className={`preset-btn ${demoBpm === 75 ? 'active' : ''}`}
                  onClick={() => setDemoBpm(75)}
                >
                  Slow (75)
                </button>
                <button
                  className={`preset-btn ${demoBpm === 90 ? 'active' : ''}`}
                  onClick={() => setDemoBpm(90)}
                >
                  Steady (90)
                </button>
                <button
                  className={`preset-btn ${demoBpm === 105 ? 'active' : ''}`}
                  onClick={() => setDemoBpm(105)}
                >
                  Fast (105)
                </button>
              </div>

              {/* Simple Slider */}
              <div className="mt-4">
                <input
                  type="range"
                  min={70}
                  max={120}
                  step={1}
                  value={demoBpm}
                  onChange={(e) => setDemoBpm(Number(e.target.value))}
                  className="apple-range-input"
                  style={{ '--pct': `${((demoBpm - 70) / (120 - 70)) * 100}%` } as React.CSSProperties}
                />
              </div>

              <p className="pace-helper-text mt-3">
                {paceLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3 Plain-English Tips ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Quick Guide</span>
          <h2 className="section-headline">3 Simple Rules</h2>
        </div>

        <div className="simple-tips-grid">
          <div className="simple-tip-card">
            <span className="tip-num">1</span>
            <h3 className="tip-title">Move with the beat</h3>
            <p className="tip-desc">
              Every beat gives you a steady tempo. Lower on one beat, press up on the next. No rushing, no slowing down.
            </p>
          </div>

          <div className="simple-tip-card">
            <span className="tip-num">2</span>
            <h3 className="tip-title">Adjust anytime</h3>
            <p className="tip-desc">
              If a workout feels too fast, slow the BPM down. When it starts feeling too easy, increase the tempo.
            </p>
          </div>

          <div className="simple-tip-card">
            <span className="tip-num">3</span>
            <h3 className="tip-title">Form comes first</h3>
            <p className="tip-desc">
              Never rush just to match a beat. Good posture and full range of motion are always more important than speed.
            </p>
          </div>
        </div>

        <div className="text-center mt-12">
          <button className="btn-apple-pill-primary" onClick={() => onNavigate('workouts')}>
            Choose a Workout
          </button>
        </div>
      </section>
    </div>
  );
}
