import { useState } from 'react';
import type { PageView } from '../components/Navbar';
import { WORKOUTS_DATA, EDUCATIONAL_DATA, EXPERTS_DATA, PODCAST_DATA } from '../data/mockData';
import { CertificationBadge, ComingSoonBadge } from '../components/Badges';
import { Player } from '@remotion/player';
import { PushupAnimation, SitupAnimation } from '../AnimationPreview';

interface HomeViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

// Defined outside component to prevent re-creation on every render
const ShowcaseAnimation = () => <PushupAnimation bpm={90} beatsPerRep={4} />;
// 60fps × (60/90 bpm) × 4 beats/rep × 4 reps = 640 frames
const SHOWCASE_DURATION_FRAMES = 640;

export function HomeView({ onNavigate }: HomeViewProps) {
  const featuredWorkout = WORKOUTS_DATA[0];
  const [heroBpm, setHeroBpm] = useState(90);
  const beatDuration = `${(60 / heroBpm).toFixed(3)}s`;
  const heroSitupDuration = Math.round(60 * (60 / heroBpm) * 4 * 4);
  const heroSliderPct = `${((heroBpm - 60) / 70) * 100}%`;
  const renderHeroSitup = () => <SitupAnimation bpm={heroBpm} />;

  return (
    <div className="page-view home-view">
      {/* ── Clean Hero ── */}
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">BeatSpeed Training</span>
        <h1 className="apple-hero-headline">Train to the beat.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Instead of just listening to music while you exercise, the beat guides the speed of your movement.
          Find your rhythm and follow along.
        </p>

        <div className="apple-hero-cta-row mt-8">
          <button className="btn-apple-pill-primary" onClick={() => onNavigate('workouts')}>
            Start a Workout
          </button>
          <button className="btn-apple-pill-secondary" onClick={() => onNavigate('learn')}>
            See How It Works
          </button>
        </div>

        {/* ── Interactive Hero Demo ── */}
        <div className="hero-demo-block mt-10">
          {/* BPM Ring */}
          <div className="hero-ring-col">
            <div className="bpm-ring-ripple" style={{ animationDuration: beatDuration }} />
            <div className="bpm-ring" style={{ animationDuration: beatDuration }}>
              <span className="bpm-ring-number">{heroBpm}</span>
              <span className="bpm-ring-unit">BPM</span>
            </div>
          </div>

          {/* Live Situp Animation */}
          <div className="hero-player-col">
            <div className="hero-player-bezel">
              <Player
                key={`hero-situp-${heroBpm}`}
                component={renderHeroSitup}
                durationInFrames={heroSitupDuration}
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
        </div>

        {/* BPM Slider */}
        <div className="hero-bpm-control mt-6">
          <div className="hero-bpm-row">
            <button
              className="hero-bpm-step"
              onClick={() => setHeroBpm(b => Math.max(60, b - 5))}
            >−5</button>
            <div className="hero-bpm-slider-wrap">
              <input
                type="range"
                min={60}
                max={130}
                value={heroBpm}
                onChange={e => setHeroBpm(Number(e.target.value))}
                className="hero-bpm-slider"
                style={{ '--pct': heroSliderPct } as React.CSSProperties}
              />
              <div className="hero-slider-labels">
                <span>Slow · 60</span>
                <span>Fast · 130</span>
              </div>
            </div>
            <button
              className="hero-bpm-step"
              onClick={() => setHeroBpm(b => Math.min(130, b + 5))}
            >+5</button>
          </div>
          <p className="hero-bpm-hint">Drag to feel the difference</p>
        </div>
      </section>

      {/* ── 3 Steps ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Simple Process</span>
          <h2 className="section-headline">How It Works</h2>
        </div>

        <div className="simple-tips-grid">
          <div className="simple-tip-card">
            <span className="tip-num">1</span>
            <h3 className="tip-title">Pick a workout</h3>
            <p className="tip-desc">
              Choose from full body, cardio, or strength sessions designed for beginners to advanced athletes.
            </p>
          </div>

          <div className="simple-tip-card">
            <span className="tip-num">2</span>
            <h3 className="tip-title">Set your speed</h3>
            <p className="tip-desc">
              Each workout starts at a recommended BPM. Adjust it up or down anytime to match your fitness level.
            </p>
          </div>

          <div className="simple-tip-card">
            <span className="tip-num">3</span>
            <h3 className="tip-title">Follow the beat</h3>
            <p className="tip-desc">
              Watch the animated guide and listen to the audio metronome to keep your reps smooth and consistent.
            </p>
          </div>
        </div>
      </section>

      {/* ── See It In Action ── */}
      <section className="section-container mt-16">
        <div className="showcase-grid">
          <div className="showcase-text-side">
            <span className="apple-eyebrow">Live Demo</span>
            <h2 className="section-headline">The beat guides each rep.</h2>
            <p className="showcase-body">
              4 beats down. 4 beats up. The metronome keeps your pace honest — no rushing, no slowing down mid-set.
            </p>
            <button
              className="btn-apple-pill-primary mt-6"
              onClick={() => onNavigate('workouts')}
            >
              Start a Workout
            </button>
          </div>

          <div className="showcase-player-side">
            <div className="showcase-player-bezel">
              <Player
                component={ShowcaseAnimation}
                durationInFrames={SHOWCASE_DURATION_FRAMES}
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
        </div>
      </section>

      {/* ── Featured Workout ── */}
      <section className="section-container mt-16">
        <div className="section-header">
          <span className="apple-eyebrow">Featured Workout</span>
          <h2 className="section-headline">Ready to try?</h2>
        </div>

        <div className="spotlight-workout-card">
          <div className="spotlight-left">
            <div className="spotlight-meta">
              <span className="meta-pill">{featuredWorkout.duration} MIN</span>
              <span className="meta-pill level-pill">{featuredWorkout.level}</span>
              <CertificationBadge />
            </div>

            <h3 className="spotlight-title">{featuredWorkout.title}</h3>
            <p className="spotlight-desc">{featuredWorkout.description}</p>

            <div className="spotlight-exercises-preview">
              <span className="preview-label">EXERCISES INCLUDED:</span>
              <div className="preview-chips">
                {featuredWorkout.exercises.map((ex, i) => (
                  <span key={i} className="preview-chip">{ex.name}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="spotlight-right">
            <div className="spotlight-bpm-badge">
              <span className="spotlight-bpm-number">{featuredWorkout.recommendedBpm}</span>
              <span className="spotlight-bpm-unit">BPM</span>
              <span className="spotlight-bpm-label">RECOMMENDED TEMPO</span>
            </div>

            <div className="spotlight-actions">
              <button
                className="btn-apple-pill-primary w-full"
                onClick={() =>
                  onNavigate('follow-along', {
                    workout: featuredWorkout.workoutType,
                    bpm: String(featuredWorkout.recommendedBpm),
                    workoutId: featuredWorkout.id,
                  })
                }
              >
                Start Workout
              </button>
              <button
                className="btn-apple-pill-secondary w-full"
                onClick={() => onNavigate('workout-detail', { id: featuredWorkout.id })}
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Educational Cards ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Learn the Science</span>
          <h2 className="section-headline">Understand the beat.</h2>
        </div>

        <div className="edu-cards-home-grid mt-8">
          {EDUCATIONAL_DATA.map((item) => (
            <button
              key={item.id}
              className="edu-card-home"
              onClick={() => onNavigate('learn')}
            >
              <span className="edu-card-category-badge">{item.category}</span>
              <h4 className="edu-card-title">{item.title}</h4>
              <p className="edu-card-desc">{item.description}</p>
              <div className="edu-card-takeaway">
                <span className="edu-takeaway-label">Key Insight</span>
                <p className="edu-takeaway-text">{item.keyTakeaway}</p>
              </div>
              <span className="edu-card-read-time">{item.readTime}</span>
            </button>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('learn')}>
            Explore All Articles →
          </button>
        </div>
      </section>

      {/* ── Expert Teaser ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">ITC Experts</span>
          <h2 className="section-headline">Train with expert guidance.</h2>
          <p className="apple-hero-sub max-w-xl mx-auto">
            Every workout is reviewed by certified professionals who understand how to pace training safely.
          </p>
        </div>

        <div className="expert-teaser-grid mt-8">
          {EXPERTS_DATA.map((expert) => (
            <div key={expert.id} className="expert-teaser-card">
              <img
                src={expert.avatarUrl}
                alt={expert.name}
                className="expert-teaser-avatar"
              />
              <div className="expert-teaser-info">
                <CertificationBadge />
                <h4 className="expert-teaser-name">{expert.name}</h4>
                <p className="expert-teaser-role">{expert.title}</p>
                <p className="expert-teaser-specialty">
                  <span className="specialty-kicker">Specialty: </span>
                  {expert.specialty}
                </p>
                <span className="expert-teaser-workout-count">
                  {expert.certifiedWorkoutsCount} certified workouts
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('experts')}>
            Meet the Experts →
          </button>
        </div>
      </section>

      {/* ── Podcast Snippets ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Listen & Learn</span>
          <h2 className="section-headline">Hear from the people behind the training.</h2>
        </div>

        <div className="podcast-row mt-8">
          {PODCAST_DATA.map((ep) => (
            <div key={ep.id} className="podcast-snippet-card">
              <span className="podcast-topic-pill">{ep.topic}</span>
              <h4 className="podcast-ep-title">{ep.title}</h4>
              <p className="podcast-ep-desc">{ep.description}</p>
              <div className="podcast-meta-row">
                <span className="podcast-speaker-name">{ep.speaker}</span>
                <span className="podcast-duration-tag">{ep.duration}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('learn')}>
            Explore More →
          </button>
        </div>
      </section>

      {/* ── MyBeatSpeed Teaser ── */}
      <section className="section-container mt-16 mb-8 text-center">
        <div className="mbs-teaser-inner">
          <ComingSoonBadge />
          <h2 className="section-headline mt-4">Your music. Your tempo.</h2>
          <p className="apple-hero-sub max-w-xl mx-auto">
            BeatSpeed Training defines your pace. MyBeatSpeed will bring that exact tempo into your music library — no pitch distortion.
          </p>

          <div className="mbs-flow-row mt-10">
            <div className="mbs-flow-step">
              <span className="mbs-flow-label">BeatSpeed Training</span>
              <span className="mbs-flow-sublabel">Defines your tempo</span>
            </div>
            <span className="mbs-flow-arrow">→</span>
            <div className="mbs-flow-step highlight">
              <span className="mbs-flow-label">90 BPM</span>
              <span className="mbs-flow-sublabel">Your target cadence</span>
            </div>
            <span className="mbs-flow-arrow">→</span>
            <div className="mbs-flow-step future">
              <span className="mbs-flow-label">MyBeatSpeed</span>
              <span className="mbs-flow-sublabel">Your music at that BPM</span>
            </div>
          </div>

          <button
            className="btn-apple-pill-secondary btn-sm mt-8"
            onClick={() => onNavigate('mybeatspeed')}
          >
            Learn More →
          </button>
        </div>
      </section>
    </div>
  );
}
