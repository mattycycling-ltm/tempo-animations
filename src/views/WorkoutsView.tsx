import { useState } from 'react';
import type { PageView } from '../components/Navbar';
import { WORKOUTS_DATA } from '../data/mockData';
import { WorkoutCard } from '../components/WorkoutCard';

interface WorkoutsViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function WorkoutsView({ onNavigate }: WorkoutsViewProps) {
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredWorkouts = WORKOUTS_DATA.filter((w) => {
    const matchesLevel = levelFilter === 'ALL' || w.level.toUpperCase() === levelFilter;
    const matchesCat = categoryFilter === 'ALL' || w.category.toUpperCase() === categoryFilter;
    return matchesLevel && matchesCat;
  });

  return (
    <div className="page-view workouts-view">
      {/* ── Apple-Style Hero ── */}
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">Workout Library</span>
        <h1 className="apple-hero-headline">Find your training pace.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Explore sessions calibrated around auditory rhythm, tempo adherence, and strict joint technique.
        </p>

        {/* ── Filter Segmented Controls ── */}
        <div className="filters-container mt-8">
          <div className="segmented-filter-bar">
            {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((level) => (
              <button
                key={level}
                className={`filter-seg-btn ${levelFilter === level ? 'active' : ''}`}
                onClick={() => setLevelFilter(level)}
              >
                {level === 'ALL' ? 'All Levels' : level.charAt(0) + level.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="segmented-filter-bar mt-3">
            {['ALL', 'FULL BODY', 'STRENGTH', 'CARDIO'].map((cat) => (
              <button
                key={cat}
                className={`filter-seg-btn ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat === 'ALL' ? 'All Categories' : cat.charAt(0) + cat.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Grid ── */}
      <section className="section-container mt-12">
        <div className="workouts-grid">
          {filteredWorkouts.length > 0 ? (
            filteredWorkouts.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onSelect={(id) => onNavigate('workout-detail', { id })}
                onStartDirect={(id) => {
                  const target = WORKOUTS_DATA.find((w) => w.id === id);
                  if (target) {
                    onNavigate('follow-along', {
                      workout: target.workoutType,
                      bpm: String(target.recommendedBpm),
                      workoutId: target.id,
                    });
                  }
                }}
              />
            ))
          ) : (
            <div className="empty-state-box">
              <p className="text-slate-400">No workouts match the selected filters.</p>
              <button
                className="btn-apple-pill-secondary btn-sm mt-4"
                onClick={() => {
                  setLevelFilter('ALL');
                  setCategoryFilter('ALL');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
