import type { ExpertData } from '../data/mockData';
import { CertificationBadge } from './Badges';

interface ExpertCardProps {
  expert: ExpertData;
  onSelectExpert?: (expertId: string) => void;
  onBook?: () => void;
}

export function ExpertCard({ expert, onSelectExpert, onBook }: ExpertCardProps) {
  return (
    <div className="apple-expert-card">
      <div className="expert-header-row">
        <img className="expert-portrait" src={expert.avatarUrl} alt={expert.name} />
        <div className="expert-meta-block">
          <CertificationBadge />
          <h3 className="expert-name">{expert.name}</h3>
          <p className="expert-role">{expert.title}</p>
        </div>
      </div>

      <div className="expert-body-block">
        <div className="expert-focus-box">
          <span className="focus-label">SPECIALTY:</span>
          <span className="focus-val">{expert.specialty}</span>
        </div>
        <p className="expert-bio-text">{expert.bio}</p>
        <blockquote className="expert-quote-bar">"{expert.philosophy}"</blockquote>
      </div>

      <div className="expert-footer-row">
        <span className="certified-badge-count">
          {expert.certifiedWorkoutsCount} CERTIFIED SESSIONS
        </span>
        {onSelectExpert && (
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onSelectExpert(expert.id)}>
            Profile & Workouts →
          </button>
        )}
      </div>
      {onBook && (
        <button
          className="btn-apple-pill-primary btn-sm w-full mt-3"
          onClick={e => { e.stopPropagation(); onBook(); }}
        >
          Book a Session
        </button>
      )}
    </div>
  );
}
