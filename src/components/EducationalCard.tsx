import type { EducationalItem, PodcastItem } from '../data/mockData';

export function EducationalCard({ item, onClick }: { item: EducationalItem; onClick?: () => void }) {
  return (
    <div className="apple-edu-card" onClick={onClick} role="button" tabIndex={0}>
      <div className="edu-header-row">
        <span className="edu-tag-pill">{item.category}</span>
        <span className="edu-read-duration">{item.readTime}</span>
      </div>
      <h3 className="edu-title">{item.title}</h3>
      <p className="edu-description">{item.description}</p>
      <div className="edu-bottom-takeaway">
        <span className="takeaway-kicker">KEY INSIGHT</span>
        <p className="takeaway-statement">{item.keyTakeaway}</p>
      </div>
    </div>
  );
}

export function PodcastCard({ podcast }: { podcast: PodcastItem }) {
  return (
    <div className="apple-podcast-card">
      <div className="podcast-header-row">
        <div className="podcast-play-glyph">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
        </div>
        <div className="podcast-meta-tags">
          <span className="podcast-tag-pill">{podcast.topic}</span>
          <span className="podcast-duration-text">{podcast.duration}</span>
        </div>
      </div>

      <h3 className="podcast-headline">{podcast.title}</h3>
      <p className="podcast-speaker-line">
        <span className="speaker-name">{podcast.speaker}</span>
        <span className="speaker-role"> · {podcast.speakerRole}</span>
      </p>
      <p className="podcast-summary">{podcast.description}</p>

      <div className="podcast-action-row mt-4">
        <button className="btn-apple-pill-secondary btn-sm flex items-center gap-2">
          <span>Play Episode</span>
          <span className="text-xs text-slate-400">({podcast.duration})</span>
        </button>
      </div>
    </div>
  );
}
