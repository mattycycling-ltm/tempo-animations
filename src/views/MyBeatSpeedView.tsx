import type { PageView } from '../components/Navbar';
import { ComingSoonBadge } from '../components/Badges';

interface MyBeatSpeedViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function MyBeatSpeedView({ onNavigate }: MyBeatSpeedViewProps) {
  return (
    <div className="page-view mybeatspeed-view">
      {/* ── Apple-Style Hero ── */}
      <section className="apple-hero-section text-center">
        <ComingSoonBadge />
        <h1 className="apple-hero-headline mt-4">Your music. At your tempo.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          BeatSpeed Training calculates your optimal neuromuscular cadence. MyBeatSpeed will soon bring
          that exact tempo directly into your personal music libraries with zero pitch distortion.
        </p>
      </section>

      {/* ── Architectural Flow ── */}
      <section className="section-container mt-12">
        <div className="section-header text-center">
          <span className="apple-eyebrow">The Synchronized Ecosystem</span>
          <h2 className="section-headline">From Training Cadence to Music Flow.</h2>
        </div>

        <div className="apple-eco-flow mt-8">
          <div className="eco-pill-step">
            <span className="eco-step-num">01</span>
            <h4 className="eco-title">BeatSpeed Training</h4>
            <p className="eco-sub">Prescribes target physiological tempo for your movement goals.</p>
          </div>

          <div className="eco-arrow-glyph">→</div>

          <div className="eco-pill-step highlight">
            <span className="eco-step-num">02</span>
            <h4 className="eco-title">Calibrated BPM</h4>
            <p className="eco-sub">Target cadence frequency (e.g. 90 BPM eccentric/concentric lock).</p>
          </div>

          <div className="eco-arrow-glyph">→</div>

          <div className="eco-pill-step future">
            <span className="eco-step-num">03</span>
            <h4 className="eco-title">MyBeatSpeed</h4>
            <p className="eco-sub">Dynamically stretches your favorite tracks to match your target BPM in real-time.</p>
          </div>
        </div>
      </section>

      {/* ── Feature Preview Card ── */}
      <section className="section-container mt-12 mb-8">
        <div className="apple-preview-dock">
          <div className="dock-meta-row">
            <span className="dock-tag">INTEGRATION PREVIEW</span>
            <div className="flex items-center gap-2">
              <span className="hud-dot"></span>
              <span className="text-xs font-mono text-slate-400">DSP AUDIO ENGINE V1.0</span>
            </div>
          </div>

          <div className="dock-main-content mt-6">
            <div className="dock-album-art">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </div>
            <div className="dock-track-info">
              <h4 className="track-title">Dynamic Time-Stretching Active</h4>
              <p className="track-status">Synchronizing playlist to target 90 BPM without vocal pitch alteration...</p>
            </div>
          </div>

          <div className="dock-footer mt-6">
            <button className="btn-apple-pill-disabled w-full" disabled>
              Launch in MyBeatSpeed (Beta Opening Soon)
            </button>
          </div>
        </div>

        <div className="text-center mt-10">
          <button className="btn-apple-pill-primary" onClick={() => onNavigate('workouts')}>
            Explore Approved Workouts
          </button>
        </div>
      </section>
    </div>
  );
}
