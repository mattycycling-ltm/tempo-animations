import { useState, useEffect, useRef } from 'react';
import type { ExpertData } from '../data/mockData';
import { EXPERTS_DATA } from '../data/mockData';

interface BookingModalProps {
  expert: ExpertData | null;
  open: boolean;
  onClose: () => void;
}

type FormState = {
  name: string;
  email: string;
  goal: string;
  trainer: string;
  message: string;
};

const GOALS = [
  'Strength & Conditioning',
  'Cardio & Endurance',
  'Flexibility & Mobility',
  'General Fitness',
  'Weight Loss',
  'Rehab & Recovery',
];

const EMPTY_FORM: FormState = { name: '', email: '', goal: '', trainer: '', message: '' };

export function BookingModal({ expert, open, onClose }: BookingModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const firstInputRef = useRef<HTMLInputElement>(null);
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) {
      if (sendTimerRef.current) { clearTimeout(sendTimerRef.current); sendTimerRef.current = null; }
      const t = setTimeout(() => { setForm(EMPTY_FORM); setErrors({}); setStatus('idle'); }, 300);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => firstInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const validate = (): boolean => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = 'Valid email required';
    if (!form.goal) e.goal = 'Required';
    if (!expert && !form.trainer) e.trainer = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    sendTimerRef.current = setTimeout(() => setStatus('success'), 1200);
  };

  const resolvedExpert = expert ?? EXPERTS_DATA.find(ex => ex.id === form.trainer) ?? null;

  return (
    <div className="booking-backdrop" onClick={onClose}>
      <div
        className="booking-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Book a session"
      >
        <button className="booking-close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {status === 'success' ? (
          <div className="booking-success">
            <div className="booking-success-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="booking-success-title">Inquiry sent!</h3>
            <p className="booking-success-sub">
              {resolvedExpert
                ? `${resolvedExpert.name} will be in touch shortly.`
                : 'A trainer will be in touch shortly.'}
            </p>
            <button className="btn-apple-pill-secondary btn-sm mt-6" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            {expert ? (
              <div className="booking-expert-header">
                <img src={expert.avatarUrl} alt={expert.name} className="booking-expert-avatar" />
                <div>
                  <p className="booking-expert-name">{expert.name}</p>
                  <p className="booking-expert-cert">{expert.certification}</p>
                </div>
              </div>
            ) : (
              <div className="booking-generic-header">
                <span className="apple-eyebrow">ITC Experts</span>
                <h3 className="booking-generic-title">Book a Session</h3>
              </div>
            )}

            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              {!expert && (
                <div className="booking-field">
                  <label className="booking-label">Preferred Trainer</label>
                  <select
                    className={`booking-select ${errors.trainer ? 'error' : ''}`}
                    value={form.trainer}
                    onChange={e => setForm(f => ({ ...f, trainer: e.target.value }))}
                  >
                    <option value="">Select a trainer</option>
                    {EXPERTS_DATA.map(ex => (
                      <option key={ex.id} value={ex.id}>{ex.name}</option>
                    ))}
                  </select>
                  {errors.trainer && <span className="booking-error">{errors.trainer}</span>}
                </div>
              )}

              <div className="booking-field">
                <label className="booking-label">Full Name</label>
                <input
                  ref={firstInputRef}
                  type="text"
                  className={`booking-input ${errors.name ? 'error' : ''}`}
                  placeholder="Your name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
                {errors.name && <span className="booking-error">{errors.name}</span>}
              </div>

              <div className="booking-field">
                <label className="booking-label">Email</label>
                <input
                  type="email"
                  className={`booking-input ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
                {errors.email && <span className="booking-error">{errors.email}</span>}
              </div>

              <div className="booking-field">
                <label className="booking-label">Training Goal</label>
                <select
                  className={`booking-select ${errors.goal ? 'error' : ''}`}
                  value={form.goal}
                  onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}
                >
                  <option value="">Select a goal</option>
                  {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                {errors.goal && <span className="booking-error">{errors.goal}</span>}
              </div>

              <div className="booking-field">
                <label className="booking-label">
                  Message <span className="booking-optional">(optional)</span>
                </label>
                <textarea
                  className="booking-textarea"
                  placeholder="Tell us about your experience level and availability"
                  rows={3}
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                className="btn-apple-pill-primary w-full"
                disabled={status === 'sending'}
              >
                {status === 'sending' ? 'Sending…' : 'Send Inquiry →'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
