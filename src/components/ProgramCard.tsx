import type { PageView } from './Navbar';
import type { ProgramData } from '../data/mockData';
import { ExerciseIcons, ICON_SIZE, ICON_STROKE } from './exerciseIcons';

// Larger icon for the card header
const CardIcon = ({ movement }: { movement: ProgramData['movement'] }) => {
  // Clone with bigger size
  const base = ExerciseIcons[movement];
  const Icon = (base as React.ReactElement<{ size?: number; strokeWidth?: number }>).type as React.ComponentType<{ size?: number; strokeWidth?: number }>;
  return <Icon size={ICON_SIZE + 6} strokeWidth={ICON_STROKE} />;
};

interface ProgramCardProps {
  program: ProgramData;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

const LEVEL_COLOUR: Record<string, string> = {
  Beginner:     'level-beginner',
  Intermediate: 'level-intermediate',
  Advanced:     'level-advanced',
};

export function ProgramCard({ program, onNavigate }: ProgramCardProps) {
  const firstWeek = program.weeks[0];
  const lastWeek  = program.weeks[program.weeks.length - 1];

  return (
    <button
      className="program-card"
      onClick={() => onNavigate('program-detail', { id: program.id })}
    >
      <div className="program-card-icon">
        <CardIcon movement={program.movement} />
      </div>

      <div className="program-card-pills">
        <span className="meta-pill">{program.durationWeeks} Weeks</span>
        <span className={`meta-pill level-pill ${LEVEL_COLOUR[program.level]}`}>{program.level}</span>
      </div>

      <h3 className="program-card-title">{program.title}</h3>

      <p className="program-card-preview">
        {firstWeek.sets}×{firstWeek.reps} @ {firstWeek.bpm} BPM
        <span className="program-card-arrow">→</span>
        {lastWeek.sets}×{lastWeek.reps} @ {lastWeek.bpm} BPM
      </p>

      <span className="program-card-cta">View Program →</span>
    </button>
  );
}
