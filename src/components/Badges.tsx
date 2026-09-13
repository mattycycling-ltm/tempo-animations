export function CertificationBadge() {
  return (
    <span className="badge badge-certified">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        <path d="m9 12 2 2 4-4"></path>
      </svg>
      <span>ITC Certified</span>
    </span>
  );
}

export function ComingSoonBadge() {
  return (
    <span className="badge badge-coming-soon">
      <span className="badge-dot"></span>
      Coming Soon
    </span>
  );
}

export function BpmDisplay({
  bpm,
  label = 'Pace',
  size = 'medium',
}: {
  bpm: number;
  label?: string;
  size?: 'small' | 'medium' | 'large';
}) {
  return (
    <div className={`bpm-pill-badge bpm-${size}`}>
      <span className="bpm-pill-val">{bpm}</span>
      <span className="bpm-pill-unit">BPM</span>
      {label && <span className="bpm-pill-label">{label}</span>}
    </div>
  );
}
