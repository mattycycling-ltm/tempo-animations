import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Play, ChevronRight, ArrowDown, HeartPulse, Check } from 'lucide-react';
import { stopAllSound } from './beatAudio';
import { scrollToEl } from './useBeatClock';
import { BeatPulse, PaceFinder, SpeedCompare } from './BeatParts';

const ExerciseDemo = lazy(() => import('./ExerciseDemo'));

const STEPS = [
  { id: 'step-1', title: 'Music has a beat' },
  { id: 'step-2', title: 'Move on the beat' },
  { id: 'step-3', title: 'The beat sets your speed' },
  { id: 'step-4', title: 'Find your pace' },
  { id: 'step-5', title: 'Stay safe' },
];

/** Jump to a step and move keyboard/screen-reader focus to its heading. */
function goToStep(id: string) {
  const section = document.getElementById(id);
  scrollToEl(section);
  section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

/**
 * Which step is in the middle of the screen: 0 = intro, 1–5 = steps,
 * 6 = finished (the closing card).
 */
function useCurrentStep() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = ['intro', ...STEPS.map((s) => s.id), 'closing'];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(ids.indexOf(e.target.id));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return current;
}

/** Fade sections in as they arrive. Class is toggled directly, no re-render. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll('.reveal') ?? [];
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

function Topbar({ current }: { current: number }) {
  const label =
    current === 0 ? '5 easy steps' : current > STEPS.length ? 'All done' : `Step ${current} of ${STEPS.length}`;
  return (
    <header className="topbar">
      <div className="topbar-row">
        <img src="/mbs-mark.png" alt="" className="topbar-mark" width={36} height={36} />
        <span className="topbar-name">BeatSpeed Training</span>
        <span className={`topbar-step ${current > STEPS.length ? 'is-done' : ''}`}>
          {current > STEPS.length && <Check aria-hidden />}
          {label}
        </span>
      </div>
      <div className="progress" aria-hidden>
        {STEPS.map((s, i) => (
          <span
            key={s.id}
            className={`progress-seg ${i + 1 < current ? 'is-done' : ''} ${i + 1 === current ? 'is-now' : ''}`}
          />
        ))}
      </div>
    </header>
  );
}

function StepHeader({ n, title }: { n: number; title: string }) {
  return (
    <header className="step-head">
      <span className="step-badge">Step {n} of {STEPS.length}</span>
      <h2 className="step-title" tabIndex={-1}>{title}</h2>
    </header>
  );
}

function NextStep({ n }: { n: number }) {
  const next = STEPS[n];
  if (!next) return null;
  return (
    <button type="button" className="next-btn" onClick={() => goToStep(next.id)}>
      <span className="next-text">
        <small>Next: step {n + 1}</small>
        {next.title}
      </span>
      <ArrowDown aria-hidden />
    </button>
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
          onPlay={stopAllSound}
        />
      ) : (
        <button
          type="button"
          className="video-poster"
          style={{ backgroundImage: 'url(/videos/beatspeed-intro-poster.jpg)' }}
          onClick={() => {
            stopAllSound();
            setStarted(true);
          }}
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

export function GuidePage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const current = useCurrentStep();
  useReveal(rootRef);

  return (
    <div className="guide" ref={rootRef}>
      <Topbar current={current} />

      <main>
        {/* ── Intro ── */}
        <div id="intro">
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
                  <a
                    href={`#${s.id}`}
                    className="toc-link"
                    onClick={(e) => {
                      e.preventDefault();
                      goToStep(s.id);
                    }}
                  >
                    <span className="toc-num">{i + 1}</span>
                    <span className="toc-title">{s.title}</span>
                    <ChevronRight aria-hidden className="toc-arrow" />
                  </a>
                </li>
              ))}
            </ol>
            <button type="button" className="btn-primary btn-wide" onClick={() => goToStep('step-1')}>
              Start with step 1 <ArrowDown aria-hidden />
            </button>
          </nav>
        </div>

        {/* ── Step 1 ── */}
        <section id="step-1" className="step reveal">
          <StepHeader n={1} title={STEPS[0].title} />
          <p className="body">
            The beat is the steady pulse you tap your foot to. We count how many beats happen in
            one minute. This is called <strong>beats per minute</strong>, or <strong>BPM</strong>.
          </p>
          <BeatPulse />
          <NextStep n={1} />
        </section>

        {/* ── Step 2 ── */}
        <section id="step-2" className="step reveal">
          <StepHeader n={2} title={STEPS[1].title} />
          <p className="body">
            Each beat tells you when to make your next move. Tap a workout and watch how every
            movement lands on the beat. The numbers light up as you count along.
          </p>
          <Suspense fallback={<div className="demo-loading">Loading the workouts…</div>}>
            <ExerciseDemo />
          </Suspense>
          <NextStep n={2} />
        </section>

        {/* ── Step 3 ── */}
        <section id="step-3" className="step reveal">
          <StepHeader n={3} title={STEPS[2].title} />
          <p className="body">
            More beats per minute means you move faster. Fewer beats per minute means you move
            slower. The movement stays the same, only the speed changes.{' '}
            <strong>Tap a speed to hear it.</strong>
          </p>
          <SpeedCompare />
          <NextStep n={3} />
        </section>

        {/* ── Step 4 ── */}
        <section id="step-4" className="step reveal">
          <StepHeader n={4} title={STEPS[3].title} />
          <p className="body">
            Every workout starts at a suggested speed. Try it, then listen to your body and go
            slower or faster. Let’s try it together now.
          </p>
          <PaceFinder />
          <NextStep n={4} />
        </section>

        {/* ── Step 5 ── */}
        <section id="step-5" className="step reveal">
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
        <section id="closing" className="closing reveal">
          <img src="/mbs-mark.png" alt="" className="closing-mark" width={88} height={88} />
          <h2 className="closing-title">
            Bring the beat to <span className="grad-text">your music.</span>
          </h2>
          <p className="body">
            MyBeatSpeed lets you change the speed of your own songs, so the music you love can
            match your training pace.
          </p>
          <button type="button" className="text-btn" onClick={() => goToStep('step-1')}>
            Go back to step 1
          </button>
        </section>
      </main>

      <footer className="foot">© {new Date().getFullYear()} BeatSpeed Training</footer>
    </div>
  );
}
