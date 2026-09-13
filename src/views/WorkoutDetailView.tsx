import type { PageView } from '../components/Navbar';
import { WORKOUTS_DATA, EXPERTS_DATA } from '../data/mockData';
import { CertificationBadge } from '../components/Badges';

interface WorkoutDetailViewProps {
  workoutId: string;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function WorkoutDetailView({ workoutId, onNavigate }: WorkoutDetailViewProps) {
  const workout = WORKOUTS_DATA.find((w) => w.id === workoutId) || WORKOUTS_DATA[0];
  const expert = EXPERTS_DATA.find((e) => e.id === workout.expertId);

  return (
    <div className="page-view workout-detail-view">
      {/* Back button */}
      <div className="detail-top-nav">
        <button className="btn-apple-back" onClick={() => onNavigate('workouts')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span>All Workouts</span>
        </button>
      </div>

      {/* Header */}
      <section className="apple-detail-header">
        <div className="detail-meta-row">
          <span className="meta-pill">{workout.duration} MIN</span>
          <span className="meta-pill level-pill">{workout.level}</span>
          <span className="meta-pill">{workout.category}</span>
          {workout.certified && <CertificationBadge />}
        </div>

        <h1 className="apple-detail-title">{workout.title}</h1>
        <p className="apple-detail-desc">{workout.description}</p>

        {expert && (
          <div className="apple-expert-credit-box">
            <img src={expert.avatarUrl} alt={expert.name} className="expert-credit-avatar" />
            <div>
              <span className="expert-credit-kicker">CO-DEVELOPED & REVIEWED BY</span>
              <p className="expert-credit-name">{expert.name} · <span className="text-slate-400 font-normal">{expert.certification}</span></p>
            </div>
          </div>
        )}
      </section>

      {/* Recommended Pace Banner */}
      <section className="apple-pace-banner mt-8">
        <div className="pace-display-box">
          <span className="pace-number">{workout.recommendedBpm}</span>
          <span className="pace-unit">BPM</span>
        </div>
        <div className="pace-info-box">
          <h3 className="pace-title">Calibrated Training Tempo</h3>
          <p className="pace-sub">
            The session commences at {workout.recommendedBpm} BPM. Live audio pulses guide eccentric lowering and concentric exertion. You can fine-tune tempo by ±1 or ±2 BPM anytime during the workout.
          </p>
        </div>
      </section>

      {/* Exercise List */}
      <section className="detail-exercises-section mt-12">
        <div className="flex justify-between items-baseline mb-6">
          <h3 className="section-subtitle mb-0">Movement Sequence</h3>
          <span className="text-xs font-mono text-slate-500">{workout.exercises.length} EXERCISES</span>
        </div>

        <div className="exercise-list-container">
          {workout.exercises.map((ex, index) => (
            <div key={index} className="exercise-row-card">
              <div className="exercise-index">0{index + 1}</div>
              <div className="exercise-main-info">
                <h4 className="exercise-name">{ex.name}</h4>
                <div className="exercise-tags">
                  {ex.reps && <span className="ex-tag">{ex.reps} Reps</span>}
                  {ex.durationSeconds && <span className="ex-tag">{Math.round(ex.durationSeconds / 60)} Min</span>}
                  {ex.cadence && <span className="ex-tag cadence">{ex.cadence}</span>}
                  {ex.burpeeVariant && <span className="ex-tag variant">{ex.burpeeVariant}</span>}
                </div>
              </div>
              <div className="exercise-bpm-tag">
                <span className="ex-bpm-val">{ex.bpm}</span>
                <span className="ex-bpm-unit">BPM</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Footer */}
      <div className="detail-cta-dock mt-12">
        <button
          className="btn-apple-pill-primary btn-xl w-full"
          onClick={() =>
            onNavigate('follow-along', {
              workout: workout.workoutType,
              bpm: String(workout.recommendedBpm),
              workoutId: workout.id,
            })
          }
        >
          Start Workout Session
        </button>
      </div>
    </div>
  );
}
