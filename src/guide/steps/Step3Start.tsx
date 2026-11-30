import { content } from '../content';
import { WORKOUT_ICONS } from '../workoutIcons';
import { Card, IconCircle } from '../components/ui';
import './Step3Start.css';

const c = content.step3;

/**
 * Step 3: from moving to the beat-count to training to the beat. A short
 * "as a start" plan: each workout, where to do it and how much.
 */
export function Step3Start() {
  return (
    <Card tone="accent">
      <p className="start-lead">{c.lead}</p>
      <h3 className="start-title">{c.listTitle}</h3>
      <ul className="start-list">
        {c.workouts.map((w) => (
          <li key={w.id} className="start-item">
            <IconCircle tone="soft">{WORKOUT_ICONS[w.id]}</IconCircle>
            <div className="start-text">
              <strong className="start-name">{w.name}</strong>
              <span className="start-where">{w.where}</span>
              <span className="start-amount">{w.amount}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
