import type { PageView } from '../components/Navbar';

interface WorkoutCompletionViewProps {
  workoutTitle?: string;
  duration?: string;
  exercisesCount?: string;
  bpm?: string;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function WorkoutCompletionView({
  workoutTitle = 'BeatSpeed Training Session',
  duration = '15 MIN',
  exercisesCount = '5',
  bpm = '90',
  onNavigate,
}: WorkoutCompletionViewProps) {
  return (
    <div className="page-view completion-view">
      <div className="apple-completion-card">
        <div className="completion-icon-enclosure">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>

        <span className="apple-eyebrow text-emerald-400">SESSION COMPLETE</span>
        <h1 className="apple-completion-headline">Workout Finished.</h1>
        <p className="apple-completion-sub">
          You synchronized your neuromuscular tempo with acoustic cues across all movements in {workoutTitle}.
        </p>

        <div className="apple-stats-row">
          <div className="stat-card">
            <span className="stat-kicker">DURATION</span>
            <span className="stat-large-val">{duration}</span>
          </div>
          <div className="stat-card">
            <span className="stat-kicker">MOVEMENTS</span>
            <span className="stat-large-val">{exercisesCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-kicker">AVERAGE TEMPO</span>
            <span className="stat-large-val">{bpm} <span className="text-sm font-normal text-slate-400">BPM</span></span>
          </div>
        </div>

        <div className="apple-completion-actions mt-8">
          <button className="btn-apple-pill-primary w-full" onClick={() => onNavigate('workouts')}>
            Return to Workouts
          </button>
          <button className="btn-apple-pill-secondary w-full" onClick={() => onNavigate('learn')}>
            Explore More Tempo Science
          </button>
        </div>
      </div>
    </div>
  );
}
