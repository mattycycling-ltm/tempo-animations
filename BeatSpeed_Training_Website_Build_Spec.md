# BeatSpeed Training — Website Build Specification

## 1. Project Goal

Build the **BeatSpeed Training educational + workout portal** around the existing workout system and existing metronome.

The metronome already exists and handles:

- BPM changes
- Workout speed changes
- Exercise animation synchronization
- Beat/metronome sound
- The core follow-the-beat workout experience

**Do not rebuild the metronome.**

The website's job is to explain BeatSpeed Training, establish credibility, organize workouts, present certified experts, surface educational/podcast content, and connect the user to the existing workout experience.

### Core user journey

**LEARN → UNDERSTAND → TRUST → TRY → TRAIN**

A new visitor should understand what BeatSpeed Training is within approximately 60 seconds.

---

# 2. Product Structure

## Main Navigation

Keep navigation minimal.

- Home
- Learn
- Workouts
- ITC Experts
- MyBeatSpeed — Coming Soon / placeholder

Do not add:

- Social feed
- Followers
- Likes
- Comments
- Chat
- Leaderboards
- Complex profile systems
- AI coach
- Wearables
- Camera tracking
- Rep detection

---

# 3. Global Design Direction

## Visual Style

The design should feel:

- Modern
- Clean
- Energetic
- Professional
- Educational
- Fitness-oriented without looking like a generic gym app

Use:

- Large typography
- Generous whitespace
- Rounded cards
- Strong photography/video areas
- Simple navigation
- Clear hierarchy
- BPM as a recurring visual identity
- Subtle motion where useful

Avoid:

- Excessive gradients
- Excessive cards
- Too many colors
- Overly complicated dashboards
- Gamification-heavy UI
- Generic stock-gym aesthetic

## Typography

Recommended:

- Inter
- Geist
- Manrope

Use a bold display weight for major headlines and regular/medium weights for supporting content.

## Color System

Use the existing BeatSpeed brand/accent color.

General structure:

- Background: white or very light neutral
- Primary text: near-black
- Secondary text: gray
- Borders: subtle gray
- Primary accent: existing BeatSpeed accent
- BPM values: consistently use the primary accent

Do not invent a new brand color system if one already exists.

## Buttons

Primary:

`START WORKOUT`

Secondary:

`LEARN MORE`

Text action:

`VIEW ALL →`

Keep button styles consistent across the site.

---

# 4. PAGE: HOME

## Purpose

Explain BeatSpeed Training quickly and send users toward learning or trying a workout.

## Section 1 — Hero

Headline:

**TRAIN TO THE BEAT.**

Supporting text:

> BeatSpeed Training uses rhythm, tempo, and movement to help you train with purpose.

Additional text:

> Instead of simply listening to music while you exercise, the beat becomes part of your training — helping guide the pace of your movement.

Primary CTA:

`EXPLORE WORKOUTS`

Secondary CTA:

`WHAT IS BEATSPEED?`

Visual:

Use a strong workout visual/video area.

The BPM should be visually prominent somewhere in the hero.

Example:

`90 BPM`

Small supporting label:

`TRAINING PACE`

---

## Section 2 — What Is BeatSpeed Training?

Headline:

**THE BEAT BECOMES YOUR GUIDE.**

Copy:

> BeatSpeed Training connects music tempo with physical movement.

> Every beat gives you a reference point for how your movement should be paced. By adjusting the BPM, you can change the speed of the exercise and find a pace that works for you.

> It’s not just music for your workout. It’s music that helps structure your workout.

CTA:

`LEARN HOW IT WORKS →`

Visual:

Show a simple visual relationship:

**BPM → RHYTHM → MOVEMENT → TRAINING**

---

## Section 3 — How It Works

Headline:

**HOW IT WORKS**

Three steps:

### 01 — CHOOSE

Choose a workout designed for your training level and goal.

### 02 — FIND YOUR BEAT

Start at the recommended BPM and find your comfortable training pace.

### 03 — FOLLOW

Let the rhythm guide the timing of your movement.

CTA:

`EXPLORE WORKOUTS`

---

## Section 4 — Featured Workout

Headline:

**FIND YOUR TRAINING PACE.**

Show one featured workout.

Workout card fields:

- Workout name
- Duration
- Level
- Recommended BPM
- ITC Certified badge
- Short description

Example:

**Beginner Full Body**

`20 MIN` · `BEGINNER`

`90 BPM`

`ITC CERTIFIED`

CTA:

`VIEW WORKOUT`

---

## Section 5 — Learn

Headline:

**UNDERSTAND THE SCIENCE OF THE BEAT.**

Show 3–4 educational cards:

- What is BPM?
- Why does rhythm matter?
- How do you choose your pace?
- How does BeatSpeed Training work?

These can initially link to sections/pages inside Learn.

CTA:

`EXPLORE LEARN →`

---

## Section 6 — Expert / ITC

Headline:

**TRAIN WITH EXPERT GUIDANCE.**

Copy:

> BeatSpeed workouts can be developed and reviewed by certified ITC professionals who understand how to structure training appropriately.

Show:

- Expert photo
- Name
- Certification
- Specialty
- Number of certified workouts

CTA:

`MEET THE EXPERTS →`

---

## Section 7 — Podcast / Educational Snippets

Headline:

**HEAR FROM THE PEOPLE BEHIND THE TRAINING.**

Display curated podcast/video snippets.

Each card:

- Thumbnail
- Episode title
- Expert/speaker
- Short description
- Duration

Important:

This is **curated educational content**, not a social feed.

CTA:

`EXPLORE MORE →`

---

## Section 8 — MyBeatSpeed Placeholder

Headline:

**YOUR MUSIC. YOUR TEMPO.**

Copy:

> Your workout recommends a training pace. MyBeatSpeed will eventually let you play your music at that recommended tempo.

Badge:

`COMING SOON`

CTA:

`LEARN ABOUT MYBEATSPEED →`

Do not implement the integration yet.

---

# 5. PAGE: LEARN

## Purpose

This is the educational foundation of the entire product.

The page should answer:

1. What is BeatSpeed Training?
2. What is BPM?
3. Why does rhythm matter?
4. How does tempo affect movement?
5. How do I choose my training pace?
6. Who creates the workouts?

---

## Learn Hero

Headline:

**LEARN THE BEAT. TRAIN WITH PURPOSE.**

Supporting text:

> Understand how rhythm, tempo, and movement come together in BeatSpeed Training.

---

## Section: What Is BeatSpeed Training?

Headline:

**WHAT IS BEATSPEED TRAINING?**

Copy:

> BeatSpeed Training is a training approach that uses rhythm and tempo to help guide physical movement.

> Instead of treating music as background entertainment, BeatSpeed makes the beat part of the training experience.

Visual:

Simple animation/diagram:

`BEAT → MOVEMENT → PACE`

---

## Section: What Is BPM?

Headline:

**BPM IS YOUR TRAINING SPEED.**

Explain:

> BPM means beats per minute.

> A higher BPM means a faster beat. A lower BPM means a slower beat.

Show a visual comparison:

`70 BPM` — Slow

`90 BPM` — Moderate

`110 BPM` — Fast

Do not imply that one BPM is universally correct for everyone.

Explain that recommended BPM depends on the exercise, workout design, training level, and individual ability.

---

## Section: Rhythm + Movement

Headline:

**WHEN THE BEAT MOVES, YOU MOVE.**

Explain:

> Rhythm gives your movement a consistent reference point.

Show an animated exercise example.

Example:

`BEAT 1 → MOVEMENT`

`BEAT 2 → MOVEMENT`

`BEAT 3 → MOVEMENT`

The exact movement-to-beat relationship should come from the existing workout/metronome implementation.

Do not invent new exercise timing rules in this page.

---

## Section: Finding Your Pace

Headline:

**FIND THE PACE THAT WORKS FOR YOU.**

Copy:

> Start with the recommended BPM for the workout.

> If the pace feels too fast, slow it down.

> If it feels too easy, increase the tempo when appropriate.

Important safety language:

> Training pace should always remain appropriate for your fitness level, the exercise, and your ability to maintain proper form.

CTA:

`TRY A WORKOUT`

---

## Section: Expert Guidance

Headline:

**BUILT WITH TRAINING EXPERTS.**

Explain the role of ITC-certified professionals.

Copy:

> BeatSpeed provides the pacing experience. Certified professionals provide the training expertise behind the workouts.

Show:

`ITC CERTIFIED EXPERTS`

↓

`WORKOUT DESIGN / REVIEW`

↓

`BEATSPEED TRAINING EXPERIENCE`

---

## Section: Educational Videos / Podcast

Create a grid of curated educational content.

Categories can include:

- BeatSpeed Basics
- Training
- Movement
- Rhythm
- Expert Insights

---

# 6. PAGE: WORKOUTS

## Purpose

Allow users to discover and start existing workouts.

The existing workout system is the source of truth.

Do not redesign the underlying workout engine.

---

## Workout Hero

Headline:

**FIND YOUR TRAINING PACE.**

Supporting text:

> Explore workouts designed around rhythm, tempo, and movement.

---

## Filters

Keep filters simple.

Possible filters:

- Goal
- Level
- Duration
- Workout type

Do not add excessive filtering in MVP.

---

## Workout Card

Every workout card should show:

**Workout Name**

Short description

`20 MIN`

`BEGINNER`

`90 BPM`

`ITC CERTIFIED`

CTA:

`VIEW WORKOUT`

---

## Example Workout Cards

### Beginner Full Body

20 min

Beginner

Recommended: 90 BPM

ITC Certified

### Lower Body Rhythm

15 min

Intermediate

Recommended: 100 BPM

ITC Certified

### Cardio Beat

25 min

Intermediate

Recommended: 110 BPM

ITC Certified

These are placeholders only unless matching workouts already exist.

---

# 7. PAGE: WORKOUT DETAIL

## Purpose

Explain a workout before the user starts.

---

## Header

Show:

Workout name

Duration

Level

ITC Certified

Recommended BPM

Example:

**BEGINNER FULL BODY**

`20 MIN` · `BEGINNER`

`90 BPM`

`ITC CERTIFIED`

---

## Description

Short explanation of the workout.

Avoid long paragraphs.

---

## Recommended Pace

Large BPM display:

**90 BPM**

Label:

`RECOMMENDED TRAINING PACE`

Supporting text:

> Start here and adjust the pace if needed.

---

## Exercise List

Display the existing workout exercises.

Each item:

- Exercise name
- Duration/reps from existing workout data
- BPM if applicable
- Thumbnail/demo

Do not create new exercise prescriptions.

---

## CTA

Large primary button:

`START WORKOUT`

---

# 8. PAGE: FOLLOW-ALONG WORKOUT

## Important

The user already has the metronome/animation/sound system.

This page should **wrap around the existing implementation**.

Do not rebuild the metronome.

---

## Layout

Large central workout area.

Show:

### Exercise

**SQUATS**

### BPM

**90 BPM**

### Beat / animation

Embed the existing metronome + animation experience.

### Timer

`00:42`

### Instruction

Example:

`FOLLOW THE BEAT`

### Controls

Use existing controls.

Potential controls:

- Pause
- Previous
- Next
- BPM -
- BPM +

Only show controls that already exist.

---

## Workout Progress

Keep this simple.

Example:

`03 / 08 EXERCISES`

Progress bar.

Do not build a complex analytics dashboard.

---

# 9. PAGE: ITC EXPERTS

## Purpose

Build trust and explain who is behind the workouts.

This should feel professional and credential-focused.

It is NOT a social profile system.

---

## Hero

Headline:

**MEET THE EXPERTS BEHIND THE TRAINING.**

Supporting text:

> Certified professionals help create and review workouts designed to make rhythm-based training practical and structured.

---

## Expert Cards

Each card:

- Photo
- Name
- Certification
- Specialty
- Short bio
- Certified workouts

CTA:

`VIEW PROFILE`

---

## Expert Profile

Show:

- Name
- Photo
- Credentials
- Certification
- Specialty
- Biography
- Training philosophy
- Certified workouts

CTA:

`VIEW CERTIFIED WORKOUTS`

---

# 10. PAGE: PODCAST / EDUCATIONAL CONTENT

This can either be a dedicated page or a section inside Learn.

## Purpose

Turn expert conversations into educational content.

Do not make this look like social media.

---

## Hero

Headline:

**LISTEN. LEARN. TRAIN.**

Supporting text:

> Conversations and insights from the people shaping BeatSpeed Training.

---

## Content Card

Each item:

- Thumbnail
- Title
- Speaker
- Topic
- Duration
- Short description

Example topics:

- Understanding Tempo
- Training With Rhythm
- Building Better Movement
- Finding Your Training Pace

---

# 11. PAGE: MYBEATSPEED

## MVP STATUS

This is a placeholder only.

Do not build the actual integration yet.

---

## Hero

Headline:

**YOUR MUSIC. YOUR TEMPO.**

Copy:

> MyBeatSpeed is the music experience built to let you change the BPM of your music.

> BeatSpeed Training tells you the pace. MyBeatSpeed will eventually help bring that pace into your music.

Badge:

`COMING SOON`

---

## Relationship Diagram

Show:

**BEATSPEED TRAINING**

Methodology + Workouts

↓

**RECOMMENDED BPM**

Example: `90 BPM`

↓

**MYBEATSPEED**

Music at your training tempo

---

## Future Integration Placeholder

Show a disabled/preview card:

**YOUR WORKOUT RECOMMENDS**

`90 BPM`

Button:

`PLAY IN MYBEATSPEED`

Disabled state:

`COMING SOON`

This visually communicates the future product connection without implementing it.

---

# 12. WORKOUT COMPLETION

After a workout:

Headline:

**YOU DID IT.**

Show:

- Workout name
- Duration
- Exercises completed
- Training BPM

Example:

`20 MIN`

`90 BPM`

`8 EXERCISES`

Primary CTA:

`BACK TO WORKOUTS`

Secondary:

`LEARN MORE ABOUT BEATSPEED`

Keep it simple.

---

# 13. FOOTER

Footer should contain:

- BeatSpeed logo
- Short description
- Home
- Learn
- Workouts
- ITC Experts
- MyBeatSpeed
- Privacy
- Terms
- Contact

Do not overload the footer.

---

# 14. COMPONENT SYSTEM

Build reusable components.

Recommended components:

- Navbar
- Footer
- Hero
- SectionHeader
- CTAButton
- WorkoutCard
- WorkoutMeta
- ExpertCard
- ExpertProfile
- PodcastCard
- EducationalCard
- BPMDisplay
- CertificationBadge
- ComingSoonBadge
- ProgressBar
- WorkoutHeader
- ExerciseList
- ContentGrid

---

# 15. DATA STRUCTURE

Use mock/static data initially if backend data is not connected.

Example workout object:

```js
{
  id: "beginner-full-body",
  title: "Beginner Full Body",
  duration: 20,
  level: "Beginner",
  recommendedBpm: 90,
  certified: true,
  description: "...",
  exercises: []
}
```

Example expert:

```js
{
  id: "expert-01",
  name: "Expert Name",
  certification: "ITC Certified",
  specialty: "Training Specialty",
  bio: "...",
  workouts: []
}
```

Example educational content:

```js
{
  id: "bpm-basics",
  title: "What Is BPM?",
  type: "education",
  category: "BeatSpeed Basics",
  description: "...",
  thumbnail: "..."
}
```

Keep content/data separate from UI components.

---

# 16. RESPONSIVE DESIGN

The site must work on:

- Desktop
- Tablet
- Mobile

Mobile navigation should collapse cleanly.

Workout follow-along should prioritize:

1. Exercise
2. Animation
3. BPM
4. Beat/metronome
5. Timer
6. Controls

Do not make users scroll excessively during a workout.

---

# 17. MOTION

Use motion intentionally.

Good uses:

- BPM number transitions
- Exercise card hover
- Page transitions
- Scroll reveals
- Beat visualization
- Progress animations

Avoid:

- Constant movement
- Distracting backgrounds
- Excessive animations
- Animation that interferes with workout instructions

The beat should feel alive, but the interface should remain readable.

---

# 18. ACCESSIBILITY

Include:

- High text contrast
- Visible focus states
- Keyboard navigation
- Accessible buttons
- Alt text for images
- Captions/transcripts for video/audio where available
- Do not rely only on color to communicate BPM/status

Workout controls should be easy to tap on mobile.

---

# 19. CONTENT RULES

Use short, confident copy.

Do not over-explain.

Prefer:

**TRAIN TO THE BEAT.**

over:

**A revolutionary new approach to fitness that combines...**

The website should demonstrate the concept instead of writing huge explanations.

Principle:

**EXPLAIN LESS. SHOW MORE. LET THE BEAT DEMONSTRATE THE CONCEPT.**

---

# 20. IMPORTANT PRODUCT BOUNDARIES

## Build now

- Home
- Learn
- Workouts
- Workout Detail
- Existing Follow-Along integration
- ITC Experts
- Educational/Podcast content
- MyBeatSpeed Coming Soon page
- Workout completion

## Do NOT build now

- AI workout generation
- AI coach
- Camera-based rep counting
- Wearable integration
- Social feed
- Followers
- Likes
- Comments
- Chat
- Leaderboards
- Calories
- Advanced analytics
- Complex personalization
- Automatic fitness assessment

---

# 21. FUTURE ARCHITECTURE

The system should eventually support:

### BeatSpeed Training

Owns:

- Methodology
- Education
- Workout library
- Workout structure
- Recommended BPM
- Training experience

### ITC

Provides:

- Certified professionals
- Workout creation/review
- Training expertise
- Credibility

### MyBeatSpeed

Owns:

- Music playback
- BPM manipulation
- Music tempo control

### Future AI

AI should eventually recommend workouts from the approved workout library.

AI should NOT invent workout prescriptions in the MVP.

Future example:

> You completed Beginner Full Body at 90 BPM.

> Based on your previous sessions, try another approved workout at 95 BPM.

---

# 22. BUILD ORDER

Implement in this order:

### Phase 1 — Foundation

- Global styles
- Typography
- Colors
- Navbar
- Footer
- Responsive layout

### Phase 2 — Education

- Home
- Learn
- Educational cards
- Podcast sections

### Phase 3 — Workout Discovery

- Workouts
- Workout cards
- Workout detail

### Phase 4 — Existing Workout Engine

- Connect existing workout UI
- Connect existing metronome
- Connect existing animation
- Connect existing sound
- Connect BPM controls

### Phase 5 — Trust

- ITC Experts
- Expert profiles
- Certification badges

### Phase 6 — Product Ecosystem

- MyBeatSpeed Coming Soon page
- Future integration placeholder

### Phase 7 — Polish

- Responsive behavior
- Animations
- Accessibility
- Loading states
- Empty states
- Error states

---

# 23. DEFINITION OF DONE

The prototype is successful if a first-time visitor can:

1. Understand what BeatSpeed Training is.
2. Understand what BPM means.
3. Understand how rhythm relates to movement.
4. See that workouts are backed by certified professionals.
5. Discover a workout.
6. Open a workout.
7. Start the existing follow-along experience.
8. Understand the relationship between BeatSpeed Training and MyBeatSpeed.

The product should feel like:

**An educational training platform with a simple guided workout experience.**

Not:

**A giant social fitness app.**

---

# 24. DESIGN TEST

Before considering a page finished, ask:

### Can the user understand the page in 5 seconds?

### Is there one obvious next action?

### Is the BPM concept visually obvious?

### Does the page feel like BeatSpeed rather than a generic fitness website?

### Are we adding complexity that the user did not ask for?

If yes, simplify.

---

# 25. CORE PRODUCT MESSAGE

Keep this idea consistent throughout the website:

**THE BEAT BECOMES YOUR GUIDE.**

BeatSpeed Training turns tempo into a practical reference for movement.

The workout defines the training.

The expert defines the structure.

The beat helps guide the pace.

MyBeatSpeed will eventually bring that tempo into the user's music.
