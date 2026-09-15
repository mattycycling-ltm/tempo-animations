import { useState } from 'react';
import type { PageView } from '../components/Navbar';
import { PROGRAMS_DATA, EXPERTS_DATA } from '../data/mockData';
import type { ExpertData } from '../data/mockData';
import { BookingModal } from '../components/BookingModal';
import { CertificationBadge } from '../components/Badges';
import { ExerciseIcons, ICON_SIZE, ICON_STROKE } from '../components/exerciseIcons';

interface ProgramDetailViewProps {
  programId: string;
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

const MOVEMENT_LABEL: Record<string, string> = {
  pushups:  'Push-ups',
  pullups:  'Pull-ups',
  abs:      'Abs / Sit-ups',
  dips:     'Dips',
  burpees:  'Burpees',
  running:  'Running',
  walking:  'Walking',
  jumprope: 'Jump Rope',
};

export function ProgramDetailView({ programId, onNavigate }: ProgramDetailViewProps) {
  const program = PROGRAMS_DATA.find(p => p.id === programId) ?? PROGRAMS_DATA[0];
  const coach: ExpertData | null = program.expertId
    ? (EXPERTS_DATA.find(e => e.id === program.expertId) ?? null)
    : null;

  const [bookingOpen, setBookingOpen] = useState(false);

  // Clone the base icon with a larger size for the header
  const HeaderIconEl = ExerciseIcons[program.movement];
  const HeaderIcon = (HeaderIconEl as React.ReactElement<{ size?: number; strokeWidth?: number }>).type as React.ComponentType<{ size?: number; strokeWidth?: number }>;

  return (
    <div className="page-view program-detail-view">

      {/* ── Back link ── */}
      <div className="section-container">
        <button className="program-back-btn" onClick={() => onNavigate('workouts')}>
          ← All Workouts
        </button>
      </div>

      {/* ── Header ── */}
      <section className="section-container mt-4">
        <div className="program-detail-header">
          <div className="program-detail-icon">
            <HeaderIcon size={ICON_SIZE + 18} strokeWidth={ICON_STROKE} />
          </div>

          <div className="program-detail-meta">
            <div className="program-detail-pills">
              <span className="meta-pill">{program.durationWeeks}-Week Program</span>
              <span className="meta-pill level-pill">{program.level}</span>
              <span className="meta-pill">{MOVEMENT_LABEL[program.movement] ?? program.movement}</span>
            </div>
            <h1 className="program-detail-title">{program.title}</h1>
            <p className="program-detail-desc">{program.description}</p>

            {/* Persistent coach CTA */}
            <button
              className="program-persistent-coach-btn"
              onClick={() => setBookingOpen(true)}
            >
              Questions? Talk to an ITC coach →
            </button>
          </div>
        </div>

        {/* Coach credit */}
        {coach && (
          <div className="program-coach-credit">
            <img src={coach.avatarUrl} alt={coach.name} className="program-coach-avatar" />
            <div className="program-coach-info">
              <CertificationBadge />
              <p className="program-coach-name">{coach.name}</p>
              <p className="program-coach-role">{coach.title}</p>
            </div>
            <button
              className="btn-apple-pill-secondary btn-sm program-coach-book-btn"
              onClick={() => setBookingOpen(true)}
            >
              Book a Session
            </button>
          </div>
        )}
      </section>

      {/* ── Week list ── */}
      <section className="section-container mt-8">
        <div className="section-header">
          <span className="apple-eyebrow">Your Roadmap</span>
          <h2 className="section-headline">Week by week.</h2>
        </div>

        <div className="program-weeks-list mt-6">
          {program.weeks.map((week) => (
            <div key={week.week} className="program-week-row">
              <div className="program-week-num">
                <span className="program-week-num-label">WK</span>
                <span className="program-week-num-val">{week.week}</span>
              </div>

              <div className="program-week-body">
                <div className="program-week-top">
                  <span className="program-week-focus">{week.focus}</span>
                  <span className="program-week-stats">
                    {week.sets}×{week.reps} &nbsp;·&nbsp; {week.bpm} BPM
                    {week.cadence && <span className="program-week-cadence"> · {week.cadence}</span>}
                  </span>
                </div>
                {week.note && (
                  <p className="program-week-note">{week.note}</p>
                )}
              </div>

              <button
                className="btn-apple-pill-primary btn-sm program-week-start-btn"
                onClick={() => onNavigate('follow-along', {
                  workout: program.movement,
                  bpm: String(week.bpm),
                })}
              >
                Start
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ── End CTA ── */}
      <section className="section-container mt-10 mb-8">
        <div className="program-end-cta">
          <div className="program-end-cta-text">
            <span className="apple-eyebrow">Keep Going</span>
            <h2 className="program-end-cta-headline">
              Completed all {program.durationWeeks} weeks?
            </h2>
            <p className="program-end-cta-body">
              You've built a solid foundation. An ITC coach can take you further — personalised programming, form review, and a plan built around your goals.
            </p>
          </div>
          <div className="program-end-cta-actions">
            <button className="btn-apple-pill-primary" onClick={() => setBookingOpen(true)}>
              Book an ITC Coach
            </button>
            <button className="btn-apple-pill-secondary" onClick={() => onNavigate('experts')}>
              Meet the Experts →
            </button>
          </div>
        </div>
      </section>

      <BookingModal
        expert={coach}
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
