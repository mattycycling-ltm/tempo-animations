import { useState } from 'react';
import type { PageView } from '../components/Navbar';
import { EXPERTS_DATA, WORKOUTS_DATA, type ExpertData } from '../data/mockData';
import { ExpertCard } from '../components/ExpertCard';
import { CertificationBadge } from '../components/Badges';
import { BookingModal } from '../components/BookingModal';

interface ExpertsViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function ExpertsView({ onNavigate }: ExpertsViewProps) {
  const [selectedExpert, setSelectedExpert] = useState<ExpertData | null>(null);
  const [bookingExpert, setBookingExpert] = useState<ExpertData | null>(null);

  const expertWorkouts = selectedExpert
    ? WORKOUTS_DATA.filter((w) => selectedExpert.certifiedWorkoutIds.includes(w.id))
    : [];

  return (
    <div className="page-view experts-view">
      {/* ── Apple Hero ── */}
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">ITC Advisory & Faculty</span>
        <h1 className="apple-hero-headline">The minds behind the tempo.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Certified biomechanists, physical therapists, and strength coaches engineer each workout
          structure to ensure auditory cadences deliver maximum training adaptation without joint compromise.
        </p>
      </section>

      {/* ── Grid ── */}
      <section className="section-container mt-12">
        <div className="experts-grid">
          {EXPERTS_DATA.map((expert) => (
            <ExpertCard
              key={expert.id}
              expert={expert}
              onSelectExpert={() => setSelectedExpert(expert)}
              onBook={() => setBookingExpert(expert)}
            />
          ))}
        </div>
      </section>

      {/* ── Expert Modal Dialog ── */}
      {selectedExpert && (
        <div className="apple-modal-backdrop" onClick={() => setSelectedExpert(null)}>
          <div className="apple-modal-surface" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-pill" onClick={() => setSelectedExpert(null)}>
              ✕
            </button>

            <div className="modal-header-profile">
              <img src={selectedExpert.avatarUrl} alt={selectedExpert.name} className="modal-portrait" />
              <div>
                <CertificationBadge />
                <h2 className="modal-person-name">{selectedExpert.name}</h2>
                <p className="modal-person-role">{selectedExpert.title}</p>
                <p className="modal-person-specialty">Specialty: <strong>{selectedExpert.specialty}</strong></p>
              </div>
            </div>

            <div className="modal-editorial-body mt-6">
              <h4 className="modal-subheading">Background & Research</h4>
              <p className="modal-body-p">{selectedExpert.bio}</p>

              <h4 className="modal-subheading mt-6">Training Philosophy</h4>
              <blockquote className="modal-quote-callout">"{selectedExpert.philosophy}"</blockquote>

              <h4 className="modal-subheading mt-6">Approved Workout Curricula ({expertWorkouts.length})</h4>
              <div className="modal-curricula-list mt-3">
                {expertWorkouts.map((w) => (
                  <div key={w.id} className="modal-curricula-item">
                    <div>
                      <h5 className="font-bold text-white text-sm">{w.title}</h5>
                      <span className="text-xs text-slate-400 font-mono">{w.duration} MIN · {w.recommendedBpm} BPM CADENCE</span>
                    </div>
                    <button
                      className="btn-apple-pill-secondary btn-sm"
                      onClick={() => {
                        setSelectedExpert(null);
                        onNavigate('workout-detail', { id: w.id });
                      }}
                    >
                      View Session →
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--apple-border)' }}>
                <button
                  className="btn-apple-pill-primary w-full"
                  onClick={() => {
                    const expert = selectedExpert;
                    setSelectedExpert(null);
                    setBookingExpert(expert);
                  }}
                >
                  Book a Session with {selectedExpert.name.split(' ')[0]}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        expert={bookingExpert}
        open={bookingExpert !== null}
        onClose={() => setBookingExpert(null)}
      />
    </div>
  );
}
