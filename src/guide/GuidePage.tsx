import { lazy, Suspense, useState } from 'react';
import {
  Play,
  Volume2,
  VolumeX,
  ChevronRight,
  Minus,
  Plus,
  Check,
  HeartPulse,
} from 'lucide-react';
import { useBeatClock } from './useBeatClock';

const ExerciseDemo = lazy(() => import('./ExerciseDemo'));

const STEPS = [
  { id: 'step-1', title: 'Music has a beat' },
  { id: 'step-2', title: 'Move on the beat' },
  { id: 'step-3', title: 'The beat sets your speed' },
  { id: 'step-4', title: 'Find your pace' },
  { id: 'step-5', title: 'Stay safe' },
];

function StepHeader({ n, title }: { n: number; title: string }) {
  return (
    <header className="step-head">
      <span className="step-badge">Step {n} of {STEPS.length}</span>
      <h2 className="step-title">{title}</h2>
    </header>
  );
}

function IntroVideo() {
  const [started, setStarted] = useState(false);
  return (
    <div className="video-card">
      {started ? (
        <video
          className="video-el"
          src="/videos/beatspeed-intro-720.mp4"
          poster="/videos/beatspeed-intro-poster.jpg"
          controls
          autoPlay
          playsInline
        />
      ) : (
        <button
          type="button"
          className="video-poster"
          style={{ backgroundImage: 'url(/videos/beatspeed-intro-poster.jpg)' }}
          onClick={() => setStarted(true)}
        >
          <span className="video-play" aria-hidden>
            <Play fill="currentColor" strokeWidth={0} />
          </span>
          <span className="video-label">
            Watch the short video <span className="video-len">1 min</span>
          </span>
        </button>
      )}
    </div>
  );
}

function BeatPulse() {
  const [sound, setSound] = useState(false);
  const beat = useBeatClock(60, 4, sound);
  return (
    <div className="pulse-card">
      <div className="pulse-ring" aria-hidden>
        <span key={beat} className={`pulse-dot ${beat === 0 ? 'is-first' : ''}`}>
          {beat + 1}
        </span>
      </div>
      <ol className="pulse-count" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className={i === beat ? 'is-on' : ''}>{i + 1}</li>
        ))}
      </ol>
      <p className="pulse-caption">
        This is <strong>60 beats per minute</strong>: one beat every second.
      </p>
      <button
        type="button"
        className={`btn-primary ${sound ? 'is-active' : ''}`}
        aria-pressed={sound}
        onClick={() => setSound(!sound)}
      >
        {sound ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
        {sound ? 'Stop the sound' : 'Hear the beat'}
      </button>
    </div>
  );
}

const SPEEDS = [
  { bpm: 70, word: 'Slow', note: 'Relaxed and easy' },
  { bpm: 90, word: 'Steady', note: 'A comfortable, even pace' },
  { bpm: 110, word: 'Fast', note: 'Quicker, more effort' },
];

export function GuidePage() {
  return (
    <div className="guide">
      <header className="topbar">
        <img src="/mbs-mark.png" alt="" className="topbar-mark" width={40} height={40} />
        <span className="topbar-name">BeatSpeed Training</span>
      </header>

      <main>
        {/* ── Intro ── */}
        <section className="hero">
          <p className="eyebrow">A simple guide</p>
          <h1 className="hero-title">
            Train to <span className="grad-text">the beat.</span>
          </h1>
          <p className="lead">
            BeatSpeed Training means exercising in time with a beat, like music. The beat tells
            you when to move, so you keep a steady pace from start to finish.
          </p>
          <IntroVideo />
        </section>

        {/* ── Steps overview ── */}
        <nav className="toc" aria-label="The five steps">
          <p className="toc-label">How it works, in 5 steps</p>
          <ol className="toc-list">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="toc-link">
                  <span className="toc-num">{i + 1}</span>
                  <span className="toc-title">{s.title}</span>
                  <ChevronRight aria-hidden className="toc-arrow" />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* ── Step 1 ── */}
        <section id="step-1" className="step">
          <StepHeader n={1} title={STEPS[0].title} />
          <p className="body">
            The beat is the steady pulse you tap your foot to. We count how many beats happen in
            one minute. This is called <strong>beats per minute</strong>, or <strong>BPM</strong>.
          </p>
          <BeatPulse />
        </section>

        {/* ── Step 2 ── */}
        <section id="step-2" className="step">
          <StepHeader n={2} title={STEPS[1].title} />
          <p className="body">
            Each beat tells you when to make your next move. Tap a workout below and watch how
            every movement lands on the beat. The numbers light up as you count along.
          </p>
          <Suspense fallback={<div className="demo-loading">Loading the workouts…</div>}>
            <ExerciseDemo />
          </Suspense>
        </section>

        {/* ── Step 3 ── */}
        <section id="step-3" className="step">
          <StepHeader n={3} title={STEPS[2].title} />
          <p className="body">
            More beats per minute means you move faster. Fewer beats per minute means you move
            slower. The movement stays the same — only the speed changes.
          </p>
          <ul className="speeds">
            {SPEEDS.map((s) => (
              <li key={s.bpm} className="speed-row">
                <span
                  className="speed-dot"
                  style={{ animationDuration: `${60 / s.bpm}s` }}
                  aria-hidden
                />
                <span className="speed-text">
                  <span className="speed-row-word">{s.word}</span>
                  <span className="speed-row-note">{s.note}</span>
                </span>
                <span className="speed-row-bpm">
                  {s.bpm}
                  <small>BPM</small>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Step 4 ── */}
        <section id="step-4" className="step">
          <StepHeader n={4} title={STEPS[3].title} />
          <p className="body">
            Every workout starts at a suggested speed. Try it, then listen to your body.
          </p>
          <ul className="pace-list">
            <li className="pace-row">
              <span className="pace-icon" aria-hidden><Minus /></span>
              <span>
                <strong>Too hard to keep up?</strong>
                <br />Tap <em>Slower</em>.
              </span>
            </li>
            <li className="pace-row">
              <span className="pace-icon is-ok" aria-hidden><Check /></span>
              <span>
                <strong>Feels just right?</strong>
                <br />Stay at that speed.
              </span>
            </li>
            <li className="pace-row">
              <span className="pace-icon" aria-hidden><Plus /></span>
              <span>
                <strong>Too easy?</strong>
                <br />Tap <em>Faster</em>, a little at a time.
              </span>
            </li>
          </ul>
        </section>

        {/* ── Step 5 ── */}
        <section id="step-5" className="step">
          <StepHeader n={5} title={STEPS[4].title} />
          <div className="safety">
            <HeartPulse aria-hidden className="safety-icon" />
            <ul className="safety-list">
              <li>Good form matters more than keeping up with the beat.</li>
              <li>If you feel pain, dizzy or out of breath, stop and rest.</li>
              <li>It is always fine to slow down or take a break.</li>
              <li>Check with your doctor before starting a new exercise routine.</li>
            </ul>
          </div>
        </section>

        {/* ── MyBeatSpeed ── */}
        <section className="closing">
          <img src="/mbs-mark.png" alt="" className="closing-mark" width={88} height={88} />
          <h2 className="closing-title">
            Bring the beat to <span className="grad-text">your music.</span>
          </h2>
          <p className="body">
            MyBeatSpeed lets you change the speed of your own songs, so the music you love can
            match your training pace.
          </p>
        </section>
      </main>

      <footer className="foot">© {new Date().getFullYear()} BeatSpeed Training</footer>
    </div>
  );
}
