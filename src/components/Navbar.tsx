import { useState } from 'react';

export type PageView =
  | 'home'
  | 'learn'
  | 'workouts'
  | 'workout-detail'
  | 'program-detail'
  | 'follow-along'
  | 'experts'
  | 'playground'
  | 'mybeatspeed'
  | 'legal'
  | 'completion';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageView; label: string; badge?: string }[] = [
    { id: 'home', label: 'Overview' },
    { id: 'learn', label: 'Science & Tempo' },
    { id: 'workouts', label: 'Workouts' },
    { id: 'experts', label: 'ITC Experts' },
    { id: 'playground', label: 'Playground' },
    { id: 'mybeatspeed', label: 'MyBeatSpeed', badge: 'Soon' },
  ];

  return (
    <header className="navbar-container">
      <div className="navbar-inner">
        {/* Brand Logo */}
        <div className="navbar-brand" onClick={() => onNavigate('home')} role="button" tabIndex={0}>
          <div className="brand-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5v14M7 9v6M22 8v8M2 11v2"></path>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">BeatSpeed</span>
            <span className="brand-sub">Training</span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          <div className="nav-segmented-pill">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
              >
                {item.label}
                {item.badge && <span className="nav-item-badge">{item.badge}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* Action Button */}
        <div className="navbar-actions">
          <button className="btn-apple-pill-primary" onClick={() => onNavigate('workouts')}>
            Start Training
          </button>

          {/* Mobile hamburger icon */}
          <button
            className="mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <line x1="4" y1="6" x2="20" y2="6"></line>
                <line x1="4" y1="18" x2="20" y2="18"></line>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-menu">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`mobile-nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(item.id);
                setMobileOpen(false);
              }}
            >
              <span>{item.label}</span>
              {item.badge && <span className="nav-item-badge">{item.badge}</span>}
            </button>
          ))}
          <div className="mobile-menu-footer">
            <button
              className="btn-apple-pill-primary w-full"
              onClick={() => {
                onNavigate('workouts');
                setMobileOpen(false);
              }}
            >
              Start Training
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
