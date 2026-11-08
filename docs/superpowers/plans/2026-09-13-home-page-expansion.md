# Home Page Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a beat dots visualizer graphic, a Remotion workout showcase section, and 4 missing spec sections (Educational Cards, Expert Teaser, Podcast Snippets, MyBeatSpeed Teaser) to the Home page.

**Architecture:** All changes live in two files: `src/views/HomeView.tsx` (JSX structure) and `src/App.css` (styles). All data (EDUCATIONAL_DATA, EXPERTS_DATA, PODCAST_DATA) already exists in `src/data/mockData.ts`. All sub-components (Player, animations, CertificationBadge, ComingSoonBadge) already exist. No new files needed.

**Tech Stack:** React 19, TypeScript, Vite 8, Remotion 4 (@remotion/player), CSS custom properties + keyframes

## Global Constraints

- Design system: dark background `#000`, emerald accent `var(--apple-accent)` = `#10b981`, SF Pro/Inter font stack, CSS variables defined in `:root` in `src/App.css`
- Utility classes (`.flex`, `.mt-8`, `.text-center`, etc.) are custom-defined in `src/App.css` lines 1701+; do not add Tailwind or any new utility library
- No new npm dependencies
- All navigation uses `onNavigate(page, params?)` prop already threaded into HomeView
- Keep all existing Home page sections intact (hero headline/CTAs, How It Works, Featured Workout) except the `simple-trust-box` Trainer Note section which gets replaced by the Expert Teaser in Task 4

---

## File Map

| File | Role |
|------|------|
| `src/views/HomeView.tsx` | All JSX additions/removals |
| `src/App.css` | All CSS additions (append to end of file, before utility block at line 1701) |

---

### Task 1: Beat Dots Visualizer in Hero

Replace the static `div.simple-tempo-hero-card` in the hero section with a pulsing 4-dot beat indicator. Each dot lights up sequentially at 90 BPM (one lit at a time) using pure CSS keyframe animation. Total cycle = 4 beats = 2.667s. Dots are offset using negative `animation-delay`.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (replace hero BPM display)

- [ ] **Step 1: Add beat dot CSS to App.css**

Append this block at the end of `src/App.css`, just before the utility classes section (around line 1700):

```css
/* ─── Beat Dots Visualizer ─────────────────────────────────── */
@keyframes beat-dot-anim {
  0% {
    background-color: var(--apple-accent);
    transform: scale(1.3);
    box-shadow: 0 0 12px var(--apple-accent-glow);
    opacity: 1;
  }
  22% {
    background-color: var(--apple-accent);
    transform: scale(1.15);
    box-shadow: 0 0 8px var(--apple-accent-glow);
    opacity: 0.85;
  }
  32% {
    background-color: rgba(16, 185, 129, 0.18);
    transform: scale(1);
    box-shadow: none;
    opacity: 0.3;
  }
  100% {
    background-color: rgba(16, 185, 129, 0.18);
    transform: scale(1);
    box-shadow: none;
    opacity: 0.3;
  }
}

.beat-dots-visualizer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-top: 2.5rem;
}

.beat-dots-row {
  display: flex;
  gap: 0.85rem;
  align-items: center;
}

.beat-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: rgba(16, 185, 129, 0.18);
  animation: beat-dot-anim 2.667s ease-in-out infinite;
}

/* Negative delays stagger each dot by 25% of the 2.667s cycle */
.beat-dot.d1 { animation-delay: 0s; }
.beat-dot.d2 { animation-delay: -2s; }
.beat-dot.d3 { animation-delay: -1.333s; }
.beat-dot.d4 { animation-delay: -0.667s; }

.beat-dots-label {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--apple-text-tertiary);
}
```

- [ ] **Step 2: Replace `simple-tempo-hero-card` in HomeView.tsx**

In `src/views/HomeView.tsx`, find this block in the hero section:

```tsx
        {/* ── Minimalist Tempo Display ── */}
        <div className="simple-tempo-hero-card mt-10">
          <div className="tempo-hero-number">
            <span>90</span>
            <span className="tempo-hero-unit">BPM</span>
          </div>
          <p className="tempo-hero-desc">Standard training tempo · 1.5 beats per second</p>
        </div>
```

Replace it with:

```tsx
        {/* ── Beat Dots Visualizer ── */}
        <div className="beat-dots-visualizer">
          <div className="beat-dots-row">
            <span className="beat-dot d1"></span>
            <span className="beat-dot d2"></span>
            <span className="beat-dot d3"></span>
            <span className="beat-dot d4"></span>
          </div>
          <p className="beat-dots-label">90 BPM · Standard training tempo · 1.5 beats per second</p>
        </div>
```

- [ ] **Step 3: Verify visually**

Run: `npm run dev` (port 5174 or default 5173)

Visit `http://localhost:517X/` and check:
- Hero shows 4 small dots below the CTAs
- One dot at a time glows emerald green and scales up, cycling left to right
- The cycle feels like a steady beat (not too fast, not slow)
- Label text "90 BPM · Standard training tempo · 1.5 beats per second" is visible below dots

- [ ] **Step 4: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: add beat dots visualizer to home hero"
```

---

### Task 2: "See It In Action" Showcase Section

Add an auto-playing Remotion push-up animation between the "How It Works" section and the "Featured Workout" section. No controls. The animation plays silently on loop — the visual alone sells the concept.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (add imports + static component + new section)

- [ ] **Step 1: Add showcase CSS to App.css**

Append to `src/App.css`:

```css
/* ─── Showcase Section ──────────────────────────────────────── */
.showcase-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3.5rem;
  align-items: center;
}

@media (max-width: 768px) {
  .showcase-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

.showcase-text-side {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.showcase-body {
  font-size: 1.05rem;
  color: var(--apple-text-secondary);
  line-height: 1.65;
  margin-top: 0.75rem;
}

.showcase-player-side {
  display: flex;
  justify-content: center;
}

.showcase-player-bezel {
  width: 210px;
  height: 374px;
  border-radius: 28px;
  overflow: hidden;
  border: 1px solid var(--apple-border);
  background: #000;
  box-shadow:
    0 0 0 1px var(--apple-border),
    0 24px 60px rgba(0, 0, 0, 0.5);
}
```

- [ ] **Step 2: Add imports and static animation component to HomeView.tsx**

At the top of `src/views/HomeView.tsx`, add these two imports after the existing imports:

```tsx
import { Player } from '@remotion/player';
import { PushupAnimation } from '../AnimationPreview';
```

Then, immediately before the `HomeView` function declaration (outside the component), add:

```tsx
// Defined outside component to prevent re-creation on every render
const ShowcaseAnimation = () => <PushupAnimation bpm={90} beatsPerRep={4} />;
// 60fps × (60/90 bpm) × 4 beats/rep × 4 reps = 640 frames
const SHOWCASE_DURATION_FRAMES = 640;
```

- [ ] **Step 3: Add the showcase section to HomeView.tsx**

In `HomeView`, find the comment `{/* ── 3 Steps ── */}` section. Insert the showcase section immediately **after** the closing `</section>` of the 3-steps block and **before** the `{/* ── Featured Workout ── */}` section:

```tsx
      {/* ── See It In Action ── */}
      <section className="section-container mt-16">
        <div className="showcase-grid">
          <div className="showcase-text-side">
            <span className="apple-eyebrow">Live Demo</span>
            <h2 className="section-headline">The beat guides each rep.</h2>
            <p className="showcase-body">
              4 beats down. 4 beats up. The metronome keeps your pace honest — no rushing, no slowing down mid-set.
            </p>
            <button
              className="btn-apple-pill-primary mt-6"
              onClick={() => onNavigate('workouts')}
            >
              Start a Workout
            </button>
          </div>

          <div className="showcase-player-side">
            <div className="showcase-player-bezel">
              <Player
                component={ShowcaseAnimation}
                durationInFrames={SHOWCASE_DURATION_FRAMES}
                compositionWidth={1080}
                compositionHeight={1920}
                fps={60}
                autoPlay
                loop
                acknowledgeRemotionLicense
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </div>
        </div>
      </section>
```

- [ ] **Step 4: Verify visually**

Run the dev server. On the Home page:
- Scroll past the 3-step section — the showcase section should appear
- Left side shows: eyebrow "LIVE DEMO", headline, body copy, and a "Start a Workout" button
- Right side shows a dark phone-bezel containing the push-up stick figure animation looping continuously
- "Start a Workout" navigates to the Workouts page

- [ ] **Step 5: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: add live workout showcase section to home page"
```

---

### Task 3: Educational Cards Section

Add a 2×2 grid of educational cards after the "Featured Workout" section. Data comes from the existing `EDUCATIONAL_DATA` array in `mockData.ts` (4 items, already defined). Each card shows category badge, title, description, and key takeaway. All cards link to the Learn page.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (add import + new section)

- [ ] **Step 1: Add educational card CSS to App.css**

Append to `src/App.css`:

```css
/* ─── Educational Cards (Home) ──────────────────────────────── */
.edu-cards-home-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

@media (max-width: 640px) {
  .edu-cards-home-grid {
    grid-template-columns: 1fr;
  }
}

.edu-card-home {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-card);
  padding: 1.5rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.edu-card-home:hover {
  background: var(--apple-card-hover);
  border-color: var(--apple-border-hover);
  transform: translateY(-2px);
}

.edu-card-category-badge {
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--apple-accent);
  background: var(--apple-accent-soft);
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  display: inline-block;
  width: fit-content;
}

.edu-card-title {
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  line-height: 1.3;
}

.edu-card-desc {
  font-size: 0.83rem;
  color: var(--apple-text-secondary);
  line-height: 1.55;
}

.edu-card-takeaway {
  background: var(--apple-accent-soft);
  border-left: 2px solid var(--apple-accent);
  padding: 0.5rem 0.75rem;
  border-radius: 0 var(--radius-inner) var(--radius-inner) 0;
  margin-top: 0.25rem;
}

.edu-takeaway-label {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--apple-accent);
  display: block;
  margin-bottom: 0.2rem;
}

.edu-takeaway-text {
  font-size: 0.8rem;
  color: var(--apple-text-primary);
  line-height: 1.4;
}

.edu-card-read-time {
  font-size: 0.7rem;
  color: var(--apple-text-tertiary);
  font-weight: 600;
  margin-top: auto;
  padding-top: 0.5rem;
}
```

- [ ] **Step 2: Add EDUCATIONAL_DATA import to HomeView.tsx**

Update the existing mockData import line in `src/views/HomeView.tsx`:

```tsx
import { WORKOUTS_DATA } from '../data/mockData';
```

Change to:

```tsx
import { WORKOUTS_DATA, EDUCATIONAL_DATA } from '../data/mockData';
```

- [ ] **Step 3: Add educational cards section to HomeView.tsx**

After the closing `</section>` of the "Featured Workout" section, insert:

```tsx
      {/* ── Educational Cards ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Learn the Science</span>
          <h2 className="section-headline">Understand the beat.</h2>
        </div>

        <div className="edu-cards-home-grid mt-8">
          {EDUCATIONAL_DATA.map((item) => (
            <button
              key={item.id}
              className="edu-card-home"
              onClick={() => onNavigate('learn')}
            >
              <span className="edu-card-category-badge">{item.category}</span>
              <h4 className="edu-card-title">{item.title}</h4>
              <p className="edu-card-desc">{item.description}</p>
              <div className="edu-card-takeaway">
                <span className="edu-takeaway-label">Key Insight</span>
                <p className="edu-takeaway-text">{item.keyTakeaway}</p>
              </div>
              <span className="edu-card-read-time">{item.readTime}</span>
            </button>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('learn')}>
            Explore All Articles →
          </button>
        </div>
      </section>
```

- [ ] **Step 4: Verify visually**

Scroll to the section after Featured Workout:
- Eyebrow "LEARN THE SCIENCE", headline "Understand the beat."
- 4 cards in a 2×2 grid, each showing category badge, title, description, and a green-tinted "Key Insight" callout
- Clicking any card navigates to the Learn page
- "Explore All Articles →" button also navigates to Learn
- On mobile: cards stack to a single column

- [ ] **Step 5: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: add educational cards section to home page"
```

---

### Task 4: Expert Teaser + Remove Trainer Note

Replace the existing "Simple Trainer Note" section at the bottom of HomeView with a proper Expert Teaser that shows both experts with photos. The old section is a duplicated, weaker version of what we're building.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (remove old section, add new one, update imports)

- [ ] **Step 1: Add expert teaser CSS to App.css**

Append to `src/App.css`:

```css
/* ─── Expert Teaser (Home) ──────────────────────────────────── */
.expert-teaser-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

@media (max-width: 640px) {
  .expert-teaser-grid {
    grid-template-columns: 1fr;
  }
}

.expert-teaser-card {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-card);
  padding: 1.75rem;
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
}

.expert-teaser-avatar {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--apple-border);
  flex-shrink: 0;
}

.expert-teaser-info {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.expert-teaser-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  margin-top: 0.3rem;
  line-height: 1.2;
}

.expert-teaser-role {
  font-size: 0.76rem;
  color: var(--apple-text-secondary);
  line-height: 1.4;
}

.expert-teaser-specialty {
  font-size: 0.76rem;
  color: var(--apple-text-secondary);
  margin-top: 0.15rem;
}

.specialty-kicker {
  color: var(--apple-text-tertiary);
  font-weight: 600;
}

.expert-teaser-workout-count {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--apple-accent);
  margin-top: 0.4rem;
}
```

- [ ] **Step 2: Update mockData import in HomeView.tsx**

Update the existing mockData import:

```tsx
import { WORKOUTS_DATA, EDUCATIONAL_DATA } from '../data/mockData';
```

Change to:

```tsx
import { WORKOUTS_DATA, EDUCATIONAL_DATA, EXPERTS_DATA } from '../data/mockData';
```

- [ ] **Step 3: Remove the Trainer Note section from HomeView.tsx**

Find and delete this entire block near the bottom of HomeView:

```tsx
      {/* ── Simple Trainer Note ── */}
      <section className="section-container mt-16 mb-8 text-center">
        <div className="simple-trust-box max-w-xl mx-auto">
          <CertificationBadge />
          <h3 className="text-lg font-bold text-white mt-3">Designed with Certified Trainers</h3>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            Every workout is reviewed by certified ITC fitness professionals to make sure movement paces are safe, effective, and sustainable.
          </p>
          <button className="btn-apple-pill-secondary btn-sm mt-4" onClick={() => onNavigate('experts')}>
            Meet the Trainers →
          </button>
        </div>
      </section>
```

- [ ] **Step 4: Add Expert Teaser section to HomeView.tsx**

In the same location where the Trainer Note was (end of the component, after Educational Cards), add:

```tsx
      {/* ── Expert Teaser ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">ITC Experts</span>
          <h2 className="section-headline">Train with expert guidance.</h2>
          <p className="apple-hero-sub max-w-xl mx-auto">
            Every workout is reviewed by certified professionals who understand how to pace training safely.
          </p>
        </div>

        <div className="expert-teaser-grid mt-8">
          {EXPERTS_DATA.map((expert) => (
            <div key={expert.id} className="expert-teaser-card">
              <img
                src={expert.avatarUrl}
                alt={expert.name}
                className="expert-teaser-avatar"
              />
              <div className="expert-teaser-info">
                <CertificationBadge />
                <h4 className="expert-teaser-name">{expert.name}</h4>
                <p className="expert-teaser-role">{expert.title}</p>
                <p className="expert-teaser-specialty">
                  <span className="specialty-kicker">Specialty: </span>
                  {expert.specialty}
                </p>
                <span className="expert-teaser-workout-count">
                  {expert.certifiedWorkoutsCount} certified workouts
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('experts')}>
            Meet the Experts →
          </button>
        </div>
      </section>
```

- [ ] **Step 5: Verify visually**

Scroll to the expert teaser section:
- Headline "Train with expert guidance." with supporting copy
- Two cards side by side, each showing the expert's circular photo, certification badge, name, role, specialty, and workout count
- "Meet the Experts →" navigates to the Experts page
- Old "Designed with Certified Trainers" trust box is gone — no duplication
- On mobile: cards stack vertically

- [ ] **Step 6: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: replace trainer note with expert teaser section on home page"
```

---

### Task 5: Podcast Snippets Section

Add 3 podcast episode cards from `PODCAST_DATA`. These are display-only (no audio playback in MVP). Cards show topic badge, episode title, speaker, duration, and a truncated description.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (add import + new section)

- [ ] **Step 1: Add podcast card CSS to App.css**

Append to `src/App.css`:

```css
/* ─── Podcast Snippets (Home) ───────────────────────────────── */
.podcast-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

@media (max-width: 900px) {
  .podcast-row {
    grid-template-columns: 1fr;
  }
}

.podcast-snippet-card {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-card);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.podcast-topic-pill {
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--apple-accent);
  background: var(--apple-accent-soft);
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  display: inline-block;
  width: fit-content;
}

.podcast-ep-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  line-height: 1.35;
}

.podcast-ep-desc {
  font-size: 0.81rem;
  color: var(--apple-text-secondary);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.podcast-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--apple-border);
  padding-top: 0.75rem;
  margin-top: auto;
}

.podcast-speaker-name {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--apple-text-secondary);
}

.podcast-duration-tag {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--apple-text-tertiary);
  font-family: monospace;
}
```

- [ ] **Step 2: Add PODCAST_DATA import to HomeView.tsx**

Update the existing mockData import:

```tsx
import { WORKOUTS_DATA, EDUCATIONAL_DATA, EXPERTS_DATA } from '../data/mockData';
```

Change to:

```tsx
import { WORKOUTS_DATA, EDUCATIONAL_DATA, EXPERTS_DATA, PODCAST_DATA } from '../data/mockData';
```

- [ ] **Step 3: Add podcast snippets section to HomeView.tsx**

After the closing `</section>` of the Expert Teaser, add:

```tsx
      {/* ── Podcast Snippets ── */}
      <section className="section-container mt-16">
        <div className="section-header text-center">
          <span className="apple-eyebrow">Listen & Learn</span>
          <h2 className="section-headline">Hear from the people behind the training.</h2>
        </div>

        <div className="podcast-row mt-8">
          {PODCAST_DATA.map((ep) => (
            <div key={ep.id} className="podcast-snippet-card">
              <span className="podcast-topic-pill">{ep.topic}</span>
              <h4 className="podcast-ep-title">{ep.title}</h4>
              <p className="podcast-ep-desc">{ep.description}</p>
              <div className="podcast-meta-row">
                <span className="podcast-speaker-name">{ep.speaker}</span>
                <span className="podcast-duration-tag">{ep.duration}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="btn-apple-pill-secondary btn-sm" onClick={() => onNavigate('learn')}>
            Explore More →
          </button>
        </div>
      </section>
```

- [ ] **Step 4: Verify visually**

Scroll to the podcast section:
- Eyebrow "LISTEN & LEARN", headline "Hear from the people behind the training."
- 3 cards in a row, each showing topic pill (e.g. "UNDERSTANDING TEMPO"), episode title, truncated description (3 lines), speaker name, and duration (e.g. "24 min")
- "Explore More →" navigates to Learn page
- On mobile (< 900px): cards stack to a single column

- [ ] **Step 5: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: add podcast snippets section to home page"
```

---

### Task 6: MyBeatSpeed Teaser Section

Add the final section — a minimal "coming soon" teaser that connects BeatSpeed Training to the upcoming MyBeatSpeed product. Shows the 3-step flow and links to the MyBeatSpeed page.

**Files:**
- Modify: `src/App.css` (append new CSS block)
- Modify: `src/views/HomeView.tsx` (add ComingSoonBadge import + new section)

- [ ] **Step 1: Add MyBeatSpeed teaser CSS to App.css**

Append to `src/App.css`:

```css
/* ─── MyBeatSpeed Teaser (Home) ─────────────────────────────── */
.mbs-teaser-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.mbs-flow-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.mbs-flow-step {
  background: var(--apple-card);
  border: 1px solid var(--apple-border);
  border-radius: var(--radius-card);
  padding: 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  min-width: 145px;
}

.mbs-flow-step.highlight {
  border-color: var(--apple-accent);
  background: var(--apple-accent-soft);
}

.mbs-flow-step.future {
  opacity: 0.55;
}

.mbs-flow-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--apple-text-primary);
  text-align: center;
}

.mbs-flow-sublabel {
  font-size: 0.68rem;
  color: var(--apple-text-secondary);
  text-align: center;
  line-height: 1.3;
}

.mbs-flow-arrow {
  font-size: 1.3rem;
  color: var(--apple-text-tertiary);
  flex-shrink: 0;
}
```

- [ ] **Step 2: Add ComingSoonBadge to existing import in HomeView.tsx**

Find:

```tsx
import { CertificationBadge } from '../components/Badges';
```

Change to:

```tsx
import { CertificationBadge, ComingSoonBadge } from '../components/Badges';
```

- [ ] **Step 3: Add MyBeatSpeed teaser section to HomeView.tsx**

After the closing `</section>` of the Podcast Snippets section, add the final section:

```tsx
      {/* ── MyBeatSpeed Teaser ── */}
      <section className="section-container mt-16 mb-8 text-center">
        <div className="mbs-teaser-inner">
          <ComingSoonBadge />
          <h2 className="section-headline mt-4">Your music. Your tempo.</h2>
          <p className="apple-hero-sub max-w-xl mx-auto">
            BeatSpeed Training defines your pace. MyBeatSpeed will bring that exact tempo into your music library — no pitch distortion.
          </p>

          <div className="mbs-flow-row mt-10">
            <div className="mbs-flow-step">
              <span className="mbs-flow-label">BeatSpeed Training</span>
              <span className="mbs-flow-sublabel">Defines your tempo</span>
            </div>
            <span className="mbs-flow-arrow">→</span>
            <div className="mbs-flow-step highlight">
              <span className="mbs-flow-label">90 BPM</span>
              <span className="mbs-flow-sublabel">Your target cadence</span>
            </div>
            <span className="mbs-flow-arrow">→</span>
            <div className="mbs-flow-step future">
              <span className="mbs-flow-label">MyBeatSpeed</span>
              <span className="mbs-flow-sublabel">Your music at that BPM</span>
            </div>
          </div>

          <button
            className="btn-apple-pill-secondary btn-sm mt-8"
            onClick={() => onNavigate('mybeatspeed')}
          >
            Learn More →
          </button>
        </div>
      </section>
```

- [ ] **Step 4: Verify visually**

Scroll to the bottom of the Home page (above footer):
- "COMING SOON" badge, headline "Your music. Your tempo.", supporting copy
- 3-step flow: [BeatSpeed Training] → [90 BPM (green accent)] → [MyBeatSpeed (dimmed)]
- "Learn More →" navigates to the MyBeatSpeed page
- Check `npm run build` produces no TypeScript errors

- [ ] **Step 5: Final full-page smoke check**

Scroll the entire Home page from top to bottom and verify this sequence:
1. Hero: headline + beat dots (animating)
2. How It Works: 3 steps (untouched)
3. See It In Action: push-up animation auto-playing in bezel
4. Featured Workout: card with "Start Workout" and "View Details" (untouched)
5. Educational Cards: 2×2 grid
6. Expert Teaser: 2 experts with photos
7. Podcast Snippets: 3 episode cards
8. MyBeatSpeed Teaser: 3-step flow, coming soon

No "Trainer Note" section (removed). All CTAs navigate to the correct pages.

- [ ] **Step 6: Commit**

```bash
git add src/views/HomeView.tsx src/App.css
git commit -m "feat: add MyBeatSpeed teaser section to home page"
```
