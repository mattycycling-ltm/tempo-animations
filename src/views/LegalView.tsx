import { useEffect } from 'react';
import type { PageView } from '../components/Navbar';

export type LegalSection = 'privacy' | 'terms' | 'contact';

interface LegalViewProps {
  section?: LegalSection;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

// NOTE: Placeholder copy. Replace with reviewed legal text before launch.
export function LegalView({ section = 'privacy', onNavigate }: LegalViewProps) {
  useEffect(() => {
    document.getElementById(`legal-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [section]);

  return (
    <div className="page-view legal-view">
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">Legal &amp; Info</span>
        <h1 className="apple-hero-headline">The fine print.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Full policies are being finalized. This page will be updated before launch.
        </p>
      </section>

      <section id="legal-privacy" className="legal-section">
        <h2 className="legal-heading">Privacy Policy</h2>
        <p className="legal-body">
          BeatSpeed Training does not require an account and does not store personal data in this
          prototype. Information entered into the booking form is not sent or saved anywhere yet.
        </p>
        <p className="legal-pending">Full privacy policy coming soon.</p>
      </section>

      <section id="legal-terms" className="legal-section">
        <h2 className="legal-heading">Terms of Service</h2>
        <p className="legal-body">
          Workouts are provided for general fitness guidance. Train at a pace appropriate for your
          fitness level and your ability to maintain proper form, and consult a professional if you
          have health concerns.
        </p>
        <p className="legal-pending">Full terms of service coming soon.</p>
      </section>

      <section id="legal-contact" className="legal-section">
        <h2 className="legal-heading">Contact &amp; Support</h2>
        <p className="legal-body">
          Want to train with a certified professional? Reach out to one of our ITC experts directly.
        </p>
        <button className="btn-apple-pill-primary mt-6" onClick={() => onNavigate('experts')}>
          Meet the Experts
        </button>
      </section>
    </div>
  );
}
