# Home Page Expansion — Design Spec
Date: 2026-09-13

## Context

The BeatSpeed Training web app has all pages implemented (Home, Learn, Workouts, WorkoutDetail, FollowAlong, Completion, Experts, MyBeatSpeed). The Home page, however, is missing several sections called for in the build spec, and lacks the visual graphics needed to immediately communicate the core BeatSpeed concept to a first-time visitor.

Goals:
1. Add two new graphics that *show* what BeatSpeed Training is before the user reads anything
2. Add 4 missing spec sections (Educational Cards, Expert Teaser, Podcast Snippets, MyBeatSpeed Teaser)

---

## New Page Structure (top to bottom)

| # | Section | Status |
|---|---------|--------|
| 1 | Hero + Beat Dots Visualizer | Modify existing |
| 2 | How It Works (3 steps) | Keep as-is |
| 3 | **See It In Action** (Remotion showcase) | New |
| 4 | Featured Workout | Keep as-is |
| 5 | **Educational Cards** | New |
| 6 | **Expert Teaser** | New (replaces old Trainer Note) |
| 7 | **Podcast Snippets** | New |
| 8 | **MyBeatSpeed Teaser** | New |

---

## Section Details

### 1. Hero — Beat Dots Visualizer

Replace the static `simple-tempo-hero-card` (which just shows "90 BPM" as a number) with a `BeatDotsVisualizer` component.

**Visual:** 4 dots in a row. Each dot lights up sequentially — dot 1 at beat 1, dot 2 at beat 2, etc. — cycling at 90 BPM (one full cycle = 4 beats = 2.667s). Only one dot is lit at a time (accent green + scale-up), the other three are dim.

**Implementation:** Pure CSS keyframe animation. Each dot shares the same `beat-dot-anim` keyframe (duration = 2.667s, iteration-count = infinite) but with negative animation-delay offsets to stagger them by 25% of the cycle:
- Dot 1: delay 0s
- Dot 2: delay -2s
- Dot 3: delay -1.333s
- Dot 4: delay -0.667s

Below the dots: `90 BPM · Standard training tempo` label.

No props needed — hardcoded at 90 BPM for the home page hero. This stays entirely in CSS (no JS timers, no state).

---

### 3. See It In Action (Remotion Showcase) — New Section

Placed between "How It Works" and "Featured Workout".

**Layout:** Two columns on desktop — text left, player right. Stacks vertically on mobile.

**Left side:**
- Eyebrow: `LIVE DEMO`
- Headline: `The beat guides each rep.`
- Body: `4 beats down. 4 beats up. The metronome keeps your pace honest — no rushing, no slowing.`
- CTA button (primary pill): `Start a Workout`

**Right side:**
- Remotion `<Player>` component rendering `<PushupAnimation bpm={90} beatsPerRep={4} />`
- `autoPlay`, `loop`, no controls
- Styled in a dark bezel (same visual language as the Learn page demo bezel)
- Fixed aspect ratio: tall/narrow (portrait phone-style, same proportions as follow-along view)

**Imports needed:**
- `Player` from `@remotion/player`
- `PushupAnimation` from `../AnimationPreview`

The `durationInFrames` calculation: `FPS * (60/bpm) * beatsPerRep * REPS_TO_SHOW = 60 * (60/90) * 4 * 4 = 640 frames`.

---

### 5. Educational Cards — New Section

**Data source:** `EDUCATIONAL_DATA` from `mockData.ts` (4 items already defined).

**Layout:**
- Eyebrow: `LEARN THE SCIENCE`
- Headline: `Understand the beat.`
- 2×2 grid of cards (or 4-col row on wide screens)
- CTA text link: `Explore All Articles →` → navigate to `'learn'`

**Each card shows:**
- Category badge (pill, e.g. `BEATSPEED BASICS`)
- Title
- `readTime` (e.g. `3 min read`)
- `keyTakeaway` in a highlighted callout line

Cards are clickable → navigate to `'learn'`.

---

### 6. Expert Teaser — New Section (replaces Trainer Note)

Remove the existing `simple-trust-box` "Trainer Note" section. Replace with a proper expert teaser.

**Data source:** `EXPERTS_DATA` from `mockData.ts` (2 experts).

**Layout:**
- Eyebrow: `ITC EXPERTS`
- Headline: `Train with expert guidance.`
- Body: `Every workout is reviewed by certified professionals who understand how to pace training safely.`
- Two expert cards side by side (or stacked on mobile)
- CTA button (secondary pill): `Meet the Experts →` → navigate to `'experts'`

**Each expert card shows:**
- Avatar photo (`expert.avatarUrl`)
- `CertificationBadge` component
- Name
- Title / role
- Specialty
- `{expert.certifiedWorkoutsCount} certified workouts`

---

### 7. Podcast Snippets — New Section

**Data source:** `PODCAST_DATA` from `mockData.ts` (3 episodes).

**Layout:**
- Eyebrow: `LISTEN & LEARN`
- Headline: `Hear from the people behind the training.`
- Horizontal row of 3 cards (scroll on mobile)
- CTA text link: `Explore More →` → navigate to `'learn'`

**Each card shows:**
- Topic badge pill (e.g. `UNDERSTANDING TEMPO`)
- Episode title
- Speaker name + role
- Duration
- Short description (truncated to 2 lines)

Cards are not clickable (no audio playback in MVP — they're discovery/education only).

---

### 8. MyBeatSpeed Teaser — New Section

**Layout:**
- Eyebrow: `COMING SOON` (use `ComingSoonBadge` component)
- Headline: `Your music. Your tempo.`
- Body: `BeatSpeed Training defines your pace. MyBeatSpeed will bring that exact tempo into your music library.`
- Simplified 3-step flow: `[BeatSpeed Training] → [90 BPM] → [MyBeatSpeed]`
- CTA button (secondary pill): `Learn More →` → navigate to `'mybeatspeed'`

This is a minimal teaser — the full ecosystem diagram lives on the MyBeatSpeed page itself.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/views/HomeView.tsx` | Add BeatDotsVisualizer, Showcase section, Edu Cards, Expert Teaser, Podcast Snippets, MBS Teaser. Remove Trainer Note. Add imports. |
| `src/App.css` | Add CSS classes for all new sections and the beat-dot animation keyframe. |

No new files. All data already exists in `mockData.ts`. All UI primitives (Player, animations, Badges, CertificationBadge, ComingSoonBadge) already exist.

---

## CSS Classes to Add

```
.beat-dots-visualizer       — wrapper row for the 4 dots + BPM label
.beat-dot                   — individual dot circle
.beat-dot.d1/.d2/.d3/.d4   — delay variants
@keyframes beat-dot-anim    — scale+color pulse, 2.667s cycle

.showcase-section           — the "See It In Action" section wrapper
.showcase-grid              — 2-col desktop layout
.showcase-text-side         — left text column
.showcase-player-bezel      — dark framed container for Remotion player

.edu-cards-home-grid        — 2×2 or 4-col grid
.edu-card-home              — individual educational card
.edu-card-category          — category badge pill
.edu-card-takeaway          — highlighted key takeaway line

.expert-teaser-grid         — 2-col grid for expert cards
.expert-teaser-card         — photo + info card

.podcast-row                — 3-col horizontal row
.podcast-snippet-card       — individual episode card
.podcast-topic-pill         — topic badge
.podcast-meta-row           — speaker + duration line

.mbs-teaser-section         — MyBeatSpeed teaser wrapper
.mbs-flow-row               — simplified 3-step flow (inline)
.mbs-flow-step              — individual step pill
.mbs-flow-arrow             — → separator
```

---

## Verification

1. Run `npm run dev`, visit Home page
2. Check the 4 beat dots animate sequentially (one lit at a time, cycling smoothly)
3. Scroll to showcase — Remotion push-up animation plays on load with no controls visible
4. Scroll through all new sections — data renders correctly from mockData
5. Click all CTAs — navigate to correct pages
6. Check mobile (narrow viewport) — two-col sections stack, podcast row is horizontally scrollable or wraps
7. Check that old "Trainer Note" is gone (no duplication with Expert Teaser)
8. Run `npm run build` — no TypeScript errors
