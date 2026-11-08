import type { PageView } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="footer-container">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <div className="navbar-brand" onClick={() => onNavigate('home')}>
            <div className="brand-logo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5v14M7 9v6M22 8v8M2 11v2"></path>
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-title">BEATSPEED</span>
              <span className="brand-sub">TRAINING</span>
            </div>
          </div>
          <p className="footer-tagline">
            BeatSpeed Training turns rhythm and tempo into a structured movement guide.
          </p>
          <p className="footer-motto">THE BEAT BECOMES YOUR GUIDE.</p>
        </div>

        <div className="footer-nav-col">
          <p className="footer-heading">Navigation</p>
          <ul>
            <li><button onClick={() => onNavigate('home')}>Home</button></li>
            <li><button onClick={() => onNavigate('learn')}>Learn</button></li>
            <li><button onClick={() => onNavigate('workouts')}>Workouts</button></li>
            <li><button onClick={() => onNavigate('experts')}>ITC Experts</button></li>
            <li><button onClick={() => onNavigate('mybeatspeed')}>MyBeatSpeed</button></li>
          </ul>
        </div>

        <div className="footer-nav-col">
          <p className="footer-heading">Legal & Info</p>
          <ul>
            <li><button onClick={() => onNavigate('legal', { section: 'privacy' })}>Privacy Policy</button></li>
            <li><button onClick={() => onNavigate('legal', { section: 'terms' })}>Terms of Service</button></li>
            <li><button onClick={() => onNavigate('legal', { section: 'contact' })}>Contact & Support</button></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} BeatSpeed Training. All rights reserved.</p>
      </div>
    </footer>
  );
}
