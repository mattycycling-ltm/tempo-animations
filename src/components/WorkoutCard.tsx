import type { WorkoutData } from '../data/mockData';
import { CertificationBadge } from './Badges';

interface WorkoutCardProps {
  workout: WorkoutData;
  onSelect: (workoutId: string) => void;
  onStartDirect?: (workoutId: string) => void;
}

export function WorkoutCard({ workout, onSelect, onStartDirect }: WorkoutCardProps) {
  return (
    <div className="workout-card">
      <div className="workout-card-header">
        <div className="workout-meta-badges">
          <span className="meta-pill">{workout.duration} MIN</span>
          <span className="meta-pill level-pill">{workout.level}</span>
        </div>
        {workout.certified && <CertificationBadge />}
      </div>

      <div className="workout-card-body">
        <h3 className="workout-card-title">{workout.title}</h3>
        <p className="workout-card-desc">{workout.description}</p>

        <div className="workout-card-bpm-bar">
          <div className="bpm-tag-box">
            <span className="bpm-tag-val">{workout.recommendedBpm}</span>
            <span className="bpm-tag-unit">BPM</span>
          </div>
          <span className="bpm-tag-label">RECOMMENDED CADENCE</span>
        </div>
      </div>

      <div className="workout-card-footer">
        <button
          className="btn-apple-pill-secondary btn-sm flex-1"
          onClick={() => onSelect(workout.id)}
        >
          Details
        </button>
        {onStartDirect && (
          <button
            className="btn-apple-pill-primary btn-sm flex-1"
            onClick={() => onStartDirect(workout.id)}
          >
            Start
          </button>
        )}
      </div>
    </div>
  );
}
