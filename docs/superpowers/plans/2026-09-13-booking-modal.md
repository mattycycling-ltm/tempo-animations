# Booking / Contact Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Book a Session" contact form modal that lets visitors inquire with any ITC expert, surfaced in four locations: Expert cards, Expert profile modal, Follow-along sidebar, and Home page expert teaser.

**Architecture:** Single reusable `BookingModal` component owns all form state (name, email, goal, trainer, message), validation, and a simulated submit flow (1-second sending → success state). Each host component holds a `bookingExpert: ExpertData | null` state that drives the modal open/closed. No backend in this iteration — form UI is complete, hookup comes later.

**Tech Stack:** React 19, TypeScript, existing CSS design system (no new dependencies)

## Global Constraints

- Dark Apple design system: `--apple-bg: #000`, `--apple-accent: #10b981`, CSS vars in `:root`
- No new npm dependencies
- `ExpertData` type from `src/data/mockData.ts` — fields used: `id`, `name`, `title`, `certification`, `avatarUrl`, `philosophy`
- `EXPERTS_DATA` array from `src/data/mockData.ts` — used to populate trainer dropdown
- All buttons follow existing `.btn-apple-pill-primary` / `.btn-apple-pill-secondary` pattern
- Modal z-index must be 300 (above existing modals at z-index 200 in follow-along view)
- `appleFadeIn` keyframe already defined in `src/App.css` — reuse it for modal entrance

---

## File Map

| File | Change |
|------|--------|
| `src/components/BookingModal.tsx` | New — full modal component |
| `src/views/ExpertsView.tsx` | Add booking state + "Book a Session" to cards and profile modal |
| `src/views/FollowAlongView.tsx` | Add expert sidebar card + booking state + "Book a Session" button |
| `src/views/HomeView.tsx` | Add booking state + "Book a Session" CTA to expert teaser section |
| `src/App.css` | Append all booking + expert-session CSS |

---

### Task 1: BookingModal Component + CSS

Create the reusable modal with form state, validation, simulated submit, and success screen. No host wiring yet.

**Files:**
- Create: `src/components/BookingModal.tsx`
- Modify: `src/App.css` (append CSS block)

**Interfaces:**
- Produces: `BookingModal` — props `{ expert: ExpertData | null; open: boolean; onClose: () => void }`
  - `expert = null` → generic header + trainer dropdown shown
  - `expert = ExpertData` → expert header pre-filled, trainer dropdown hidden

- [ ] **Step 1: Create `src/components/BookingModal.tsx`**

```tsx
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

  useEffect(() => {
    if (!open) {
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
    if (!form.email.trim() || !form.email.includes('@') || !form.email.includes('.'))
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
    setTimeout(() => setStatus('success'), 1200);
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
```

- [ ] **Step 2: Append booking CSS to `src/App.css`**

Append this block at the end of `src/App.css`:

```css
/* ─── Booking Modal ──────────────────────────────────────────── */
.booking-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 300;
  padding: 1rem;
}

.booking-modal {
  background: var(--apple-surface-elevated);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-card);
  padding: 2rem;
  width: 100%;
  max-width: 440px;
  position: relative;
  animation: appleFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  max-height: 90vh;
  overflow-y: auto;
}

.booking-close-btn {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--apple-text-secondary);
  transition: background 0.15s, color 0.15s;
}

.booking-close-btn:hover {
  background: var(--apple-card-hover);
  color: var(--apple-text-primary);
}

.booking-expert-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--apple-border);
}

.booking-expert-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--apple-border);
  flex-shrink: 0;
}

.booking-expert-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--apple-text-primary);
}

.booking-expert-cert {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--apple-accent);
  margin-top: 2px;
}

.booking-generic-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--apple-border);
}

.booking-generic-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  margin-top: 0.35rem;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.booking-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.booking-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--apple-text-tertiary);
}

.booking-optional {
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
  opacity: 0.6;
}

.booking-input,
.booking-select,
.booking-textarea {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-inner);
  color: var(--apple-text-primary);
  font-size: 0.9rem;
  padding: 0.65rem 0.9rem;
  width: 100%;
  transition: border-color 0.15s;
  font-family: inherit;
}

.booking-input:focus,
.booking-select:focus,
.booking-textarea:focus {
  outline: none;
  border-color: var(--apple-accent);
}

.booking-input.error,
.booking-select.error {
  border-color: #ef4444;
}

.booking-input::placeholder,
.booking-textarea::placeholder {
  color: var(--apple-text-tertiary);
  opacity: 0.6;
}

.booking-select {
  -webkit-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2386868b' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  padding-right: 2.5rem;
  cursor: pointer;
}

.booking-select option {
  background: #1a1a1e;
}

.booking-textarea {
  resize: vertical;
  min-height: 80px;
}

.booking-error {
  font-size: 0.72rem;
  color: #ef4444;
  font-weight: 600;
}

.booking-success {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 1rem 0;
}

.booking-success-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--apple-accent-soft);
  border: 2px solid var(--apple-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--apple-accent);
  margin-bottom: 1rem;
}

.booking-success-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--apple-text-primary);
}

.booking-success-sub {
  font-size: 0.9rem;
  color: var(--apple-text-secondary);
  margin-top: 0.5rem;
  line-height: 1.5;
}

/* ─── Expert Session Card (Follow-Along Sidebar) ─────────────── */
.expert-session-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.expert-session-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--apple-border);
  flex-shrink: 0;
}

.expert-session-name {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  line-height: 1.2;
}

.expert-session-cert {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--apple-accent);
  margin-top: 2px;
}

.expert-session-quote {
  font-size: 0.76rem;
  color: var(--apple-text-secondary);
  line-height: 1.45;
  font-style: italic;
  margin-top: 0.65rem;
  padding-left: 0.75rem;
  border-left: 2px solid var(--apple-border);
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: `✓ built` with no TypeScript errors. The component exists but isn't rendered anywhere yet.

- [ ] **Step 4: Commit**

```bash
git add src/components/BookingModal.tsx src/App.css
git commit -m "feat: add BookingModal component with form, validation, and success state"
```

---

### Task 2: Wire BookingModal into ExpertsView

Add "Book a Session" to expert cards in the grid, and as the primary CTA at the bottom of the expert profile modal.

**Files:**
- Modify: `src/views/ExpertsView.tsx`

**Interfaces:**
- Consumes: `BookingModal` from `../components/BookingModal`
- Consumes: `ExpertData` type from `../data/mockData`

- [ ] **Step 1: Add import and state to ExpertsView**

In `src/views/ExpertsView.tsx`, add to the top:

```tsx
import { BookingModal } from '../components/BookingModal';
import type { ExpertData } from '../data/mockData';
```

Inside `ExpertsView` function, add alongside the existing `selectedExpert` state:

```tsx
const [bookingExpert, setBookingExpert] = useState<ExpertData | null>(null);
```

- [ ] **Step 2: Add "Book a Session" button to each expert card**

In the experts grid, each `<ExpertCard>` is rendered with an `onSelectExpert` prop. Find this block:

```tsx
          {EXPERTS_DATA.map((expert) => (
            <ExpertCard
              key={expert.id}
              expert={expert}
              onSelectExpert={() => setSelectedExpert(expert)}
            />
          ))}
```

The `ExpertCard` component is at `src/components/ExpertCard.tsx`. Read it first to understand its current props. Then add an `onBook` prop:

Open `src/components/ExpertCard.tsx`, read its interface, and add `onBook: () => void` to the props interface. Then inside the card JSX, add a "Book a Session" button:

```tsx
<button
  className="btn-apple-pill-primary btn-sm w-full mt-3"
  onClick={e => { e.stopPropagation(); onBook(); }}
>
  Book a Session
</button>
```

Back in `ExpertsView.tsx`, update the render call:

```tsx
{EXPERTS_DATA.map((expert) => (
  <ExpertCard
    key={expert.id}
    expert={expert}
    onSelectExpert={() => setSelectedExpert(expert)}
    onBook={() => setBookingExpert(expert)}
  />
))}
```

- [ ] **Step 3: Add "Book a Session" to the expert profile modal**

In the expert profile modal JSX in `ExpertsView.tsx`, find the bottom of `.modal-editorial-body` (after the curricula list section). Add before the closing `</div>` of `modal-editorial-body`:

```tsx
              <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--apple-border)' }}>
                <button
                  className="btn-apple-pill-primary w-full"
                  onClick={() => {
                    setSelectedExpert(null);
                    setBookingExpert(selectedExpert);
                  }}
                >
                  Book a Session with {selectedExpert.name.split(' ')[0]}
                </button>
              </div>
```

- [ ] **Step 4: Render BookingModal**

At the very end of the ExpertsView return, after the expert profile modal closing `)}`, add:

```tsx
      <BookingModal
        expert={bookingExpert}
        open={bookingExpert !== null}
        onClose={() => setBookingExpert(null)}
      />
```

- [ ] **Step 5: Verify**

Run `npm run build`. Then open the app, go to Experts page:
- Each expert card has a "Book a Session" button
- Clicking it opens the modal pre-filled with that expert's name + photo
- Filling form and clicking "Send Inquiry →" shows 1-second sending state → "Inquiry sent!" success screen
- "Book a Session with Marcus" button in the expert profile modal also opens the booking modal
- ESC and backdrop click close the modal

- [ ] **Step 6: Commit**

```bash
git add src/views/ExpertsView.tsx src/components/ExpertCard.tsx
git commit -m "feat: add Book a Session to expert cards and profile modal"
```

---

### Task 3: Expert Sidebar Card + Booking in FollowAlongView

Add an expert trainer card at the top of the follow-along sidebar for branded workouts (workouts with an `expertId`). The card shows the expert's photo, name, cert, and a truncated philosophy quote, with a "Book a Session" button below.

**Files:**
- Modify: `src/views/FollowAlongView.tsx`

**Interfaces:**
- Consumes: `BookingModal` from `../components/BookingModal`
- Consumes: `EXPERTS_DATA`, `ExpertData` from `../data/mockData`

- [ ] **Step 1: Add imports and state**

In `src/views/FollowAlongView.tsx`, update the mockData import:

```tsx
import { WORKOUTS_DATA, EXPERTS_DATA } from '../data/mockData';
```

Add `ExpertData` type import:

```tsx
import type { WorkoutType, BurpeeVariant } from '../types';
```

Change to:

```tsx
import type { WorkoutType, BurpeeVariant } from '../types';
import type { ExpertData } from '../data/mockData';
```

Add the BookingModal import:

```tsx
import { BookingModal } from '../components/BookingModal';
```

Inside the `FollowAlongView` function, add alongside existing state declarations:

```tsx
const [bookingExpert, setBookingExpert] = useState<ExpertData | null>(null);
```

Derive the expert from the workout data (add after `const workoutData = ...` line):

```tsx
const sessionExpert = workoutData?.expertId
  ? EXPERTS_DATA.find(e => e.id === workoutData.expertId) ?? null
  : null;
```

- [ ] **Step 2: Add expert trainer card to sidebar**

In the sidebar JSX, find the opening `{/* Right Session Control Dock */}` section. The sidebar currently starts with `{/* BPM Card */}`. Add the expert card **before** the BPM card:

```tsx
          {/* Expert Trainer Card — only for branded workouts */}
          {sessionExpert && (
            <div className="sidebar-card">
              <span className="control-label">YOUR TRAINER</span>
              <div className="expert-session-profile">
                <img
                  src={sessionExpert.avatarUrl}
                  alt={sessionExpert.name}
                  className="expert-session-avatar"
                />
                <div>
                  <p className="expert-session-name">{sessionExpert.name}</p>
                  <p className="expert-session-cert">{sessionExpert.certification}</p>
                </div>
              </div>
              <blockquote className="expert-session-quote">
                "{sessionExpert.philosophy.slice(0, 90)}…"
              </blockquote>
              <button
                className="btn-apple-pill-secondary btn-sm w-full mt-3"
                onClick={() => setBookingExpert(sessionExpert)}
              >
                Book a Session
              </button>
            </div>
          )}
```

- [ ] **Step 3: Render BookingModal**

At the very end of the FollowAlongView return, after the completion check modal closing `)}`, add:

```tsx
      <BookingModal
        expert={bookingExpert}
        open={bookingExpert !== null}
        onClose={() => setBookingExpert(null)}
      />
```

- [ ] **Step 4: Verify**

Run `npm run build`. Start a branded workout (e.g. "Beginner Full Body" by Dr. Vance):
- Sidebar shows a trainer card at the top with Dr. Vance's photo, name, cert, and truncated philosophy
- "Book a Session" opens the booking modal pre-filled with Dr. Vance
- Success state shows "Dr. Vance will be in touch shortly."
- Start an unbranded workout — no trainer card appears in sidebar

- [ ] **Step 5: Commit**

```bash
git add src/views/FollowAlongView.tsx
git commit -m "feat: add expert trainer card and booking CTA to follow-along sidebar"
```

---

### Task 4: Booking CTA in HomeView Expert Teaser

Add a primary "Book a Session" button alongside the existing "Meet the Experts →" button in the home page expert teaser section.

**Files:**
- Modify: `src/views/HomeView.tsx`

**Interfaces:**
- Consumes: `BookingModal` from `../components/BookingModal`

- [ ] **Step 1: Add import and state to HomeView**

In `src/views/HomeView.tsx`, add import:

```tsx
import { BookingModal } from '../components/BookingModal';
```

Inside `HomeView`, add alongside `heroBpm` state:

```tsx
const [homeBookingOpen, setHomeBookingOpen] = useState(false);
```

- [ ] **Step 2: Replace the expert teaser CTA**

Find this block in `HomeView.tsx`:

```tsx
        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('experts')}>
            Meet the Experts →
          </button>
        </div>
```

Replace with:

```tsx
        <div className="flex gap-3 justify-center mt-8">
          <button className="btn-apple-pill-primary btn-sm" onClick={() => setHomeBookingOpen(true)}>
            Book a Session
          </button>
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('experts')}>
            Meet the Experts →
          </button>
        </div>
```

- [ ] **Step 3: Render BookingModal**

At the very end of `HomeView`'s return, before the final closing `</div>`, add:

```tsx
      <BookingModal
        expert={null}
        open={homeBookingOpen}
        onClose={() => setHomeBookingOpen(false)}
      />
```

- [ ] **Step 4: Verify**

Run `npm run build`. On the home page:
- Expert teaser section has two buttons: "Book a Session" (primary/white) and "Meet the Experts →" (secondary)
- "Book a Session" opens the generic modal with trainer dropdown (no pre-filled expert)
- User selects trainer, fills form, submits → success screen names the selected trainer
- ESC closes modal

- [ ] **Step 5: Final full smoke check**

Open each location in the browser and verify:
1. **Home page** expert teaser → "Book a Session" → generic modal → submit → success
2. **Experts page** card → "Book a Session" → expert pre-filled → submit → success
3. **Experts page** profile modal → "Book a Session with Marcus" → expert pre-filled → submit → success
4. **Follow-along** branded workout → trainer card visible → "Book a Session" → submit → success
5. **Follow-along** unbranded workout → no trainer card

Run `npm run build` — zero TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add src/views/HomeView.tsx
git commit -m "feat: add booking CTA to home page expert teaser section"
```
