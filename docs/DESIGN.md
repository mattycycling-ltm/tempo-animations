# BeatSpeed Training Guide: design system and handoff

The one document to read before you change, extend or embed the guide.
Everything here matches the code as of **16 November 2026** (design pass,
WCAG 2.1 AA audit, handoff). If you change a token, component or breakpoint,
update the matching section.

**Contents**

1. [At a glance](#1-at-a-glance)
2. [Design principles](#2-design-principles)
3. [Where things live](#3-where-things-live)
4. [Tokens](#4-tokens)
5. [Components](#5-components)
6. [Layout and breakpoints](#6-layout-and-breakpoints)
7. [Motion](#7-motion)
8. [Sound and timing](#8-sound-and-timing)
9. [The steps, state by state](#9-the-steps-state-by-state)
10. [Content and copy](#10-content-and-copy)
11. [Extending the guide](#11-extending-the-guide)
12. [Accessibility](#12-accessibility)
13. [Embedding in the MyBeatSpeed app](#13-embedding-in-the-mybeatspeed-app)
14. [Known gaps and follow-ups](#14-known-gaps-and-follow-ups)
15. [Checklist for every change](#15-checklist-for-every-change)

---

## 1. At a glance

| | |
|---|---|
| **What** | One scrolling page that teaches *training to the beat* in five hands-on steps, plus a one-minute intro video. |
| **Where** | Inside the MyBeatSpeed app, in a webview. It also works in any modern browser. |
| **Who** | Everyone. It is built to work for older adults: big text, big targets, plain words, no surprises. |
| **Stack** | React 19, TypeScript, Vite. Plain CSS with custom properties (no CSS framework). Icons from `lucide-react`. The Step 2 animation runs in the Remotion Player. |
| **Look** | Dark only. MyBeatSpeed magenta `#E12ED2` on black, set in Inter. |
| **Output** | Static files in `dist/` (hosted on Cloudflare Pages today). No backend, routing, cookies, storage or analytics. |
| **Weight** | 73 kB of JS and 5 kB of CSS (gzipped) for first paint. The animation chunk (98 kB gzipped) loads right after. The video (3.1 MB) loads only when someone taps play. |

## 2. Design principles

These are the reasons behind most decisions in this document. When a case
isn't covered here, use them to decide.

1. **Readable without reaching for glasses.** Body text is 20px, nothing is
   smaller than 16px, and every text color has at least 7:1 contrast on its
   background (the one exception is white on magenta buttons, at 5.75:1).
   *Why:* many readers are older, and small grey text is the first thing that
   stops them.
2. **Easy to hit.** Every touch target is at least 56px, the main choices are
   72px, and there is room between them. *Why:* fingers are less precise,
   hands may shake, and phones are often held in one hand.
3. **Plain words, one idea at a time.** Sentences are short. "Beats per
   minute" is written out in full wherever there's room. Each step has one main
   action. *Why:* BPM is a new idea for most readers.
4. **No surprises.** Nothing makes sound until it's tapped, and only one thing
   plays at a time. Anything you can't see stops. Nothing moves on its own except
   the beat itself. *Why:* sudden sound in public is embarrassing, and two beats
   at once are confusing.
5. **Kind feedback.** The page says "A little early. Wait for the light.",
   never "Wrong". The timing window is generous (±150 ms). *Why:* the aim is
   confidence, not a test.
6. **Always a way on, always a way back.** Every step ends with a big "Next:
   step N", and the overview jumps anywhere. Every state can be left: Stop,
   Pause, Try again.
7. **Same thing, same look.** There is one button family, one tile, one speed
   readout and one focus ring. *Why:* once someone has learned a control,
   they'll recognise it everywhere on the page.
8. **Respect the reader's settings.** Text size: every size is in rem, and
   layouts switch on rem-based widths. Reduce motion: nothing slides or grows,
   and the beat becomes a fade. Increase contrast: edges and secondary text get
   stronger.

## 3. Where things live

```
index.html                     Inter font, viewport-fit=cover, theme-color
src/main.tsx                   loads the design system (tokens → base → components), dev token check
src/App.tsx                    renders the guide
src/guide/
  content.ts                   ALL page copy, plus STEPS (ids and titles)
  exercises.ts                 the 8 workouts (names, how-to, beat words, speeds, framing) + paceWord()
  GuidePage.tsx / .css         the page: top bar, intro, overview, steps, closing, footer
  design/
    tokens.css                 design tokens: the only place for colors, sizes and timings
    tokens.ts                  brand colors for JS/SVG code + checkTokenDrift()
    base.css                   element defaults, page container, focus ring, utilities, shared keyframes
    components.css             .btn .card .chip .tile .bpm .icon-circle
  components/
    ui.tsx                     Button, IconButton, Card, Chip, BpmReadout, IconCircle
    Topbar.tsx                 sticky bar: brand, step chip, progress
    StepSection.tsx            the frame of every step: badge, title, intro, "Next" button
    IntroVideo.tsx             tap-to-play video
    RichText.tsx               **bold** in copy
  steps/
    Step1Beat.tsx / .css       pulse, "Hear the beat", tap-along
    Step2Move.tsx / .css       workout picker, animated demo, count, speed, sound
    Step3Speed.tsx / .css      Slow / Steady / Fast rows
    Step4Pace.tsx / .css       pace finder
    Step5Safety.tsx / .css     safety list
  demo/
    DemoPlayer.tsx             Remotion <Player> (its own lazy-loaded chunk)
    DemoComposition.tsx        figure-only composition in brand colors
    constants.ts               DEMO_FPS (60) and DEMO_SIZE (1080); safe to import without Remotion
  lib/
    audio.ts                   one AudioContext, scheduled clicks, one sound at a time
    useBeatClock.ts            beat counter and tap timing
    hooks.ts                   scrolling, in-view, page-visible, current section, reveal, deep links
    cx.ts                      class-name joiner
src/remotion-components/       stick-figure engine, shared with the YouTube renders (restyle via theme, not here)
src/types.ts                   WorkoutType
src/useMetronome.ts            standalone metronome hook, kept for reuse (the guide doesn't use it)
public/mbs-mark.png            logo mark
public/videos/                 intro video (720p) and poster; also an unused 12.7 MB master (see §14)
```

**Where styles go:**
- Styles live next to what they style. A look that several steps share
  goes in `components.css`; a look used by one step goes in that step's CSS file.
- The only inline styles in TSX are Step 3's per-speed animation duration (a
  number computed from the BPM) and Remotion's own sizing.

## 4. Tokens

All tokens are CSS custom properties in [`src/guide/design/tokens.css`](../src/guide/design/tokens.css).

### Rules

- **Never hard-code a color.** None exist outside `tokens.css`. To check,
  run the command below; it should print nothing:
  ```bash
  grep -rnE '#[0-9a-fA-F]{3,8}\b|rgba?\(' src/guide --include='*.css' | grep -v tokens.css
  ```
- **Use the spacing and type tokens** for gaps, padding and font sizes.
  Literal `px` is fine in three cases only:
  - 1px hairlines;
  - a one-off drawing size inside one component (for example the 160px pulse ring);
  - an optical nudge (the play triangle's 5px).

  If you use the same literal twice, make it a token.
- **JavaScript and SVG** can't read CSS variables. Import `BRAND` from
  `design/tokens.ts` instead. In development, `checkTokenDrift()` warns in the
  console if `tokens.ts` and `tokens.css` disagree.
- **Adding a token:**
  1. Add it to `tokens.css` with a comment saying what it's for. For a color,
     include its contrast.
  2. Add it to the tables below.

### Color

Contrast is shown as *on `--color-bg` / on `--color-surface`*. WCAG AA needs
4.5:1 for text, and 3:1 for large text and for the edges of controls.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--color-bg` | `#000000` | Page background | |
| `--color-surface` | `#0d0d0f` | Cards, tiles, the workout stage | |
| `--color-surface-raised` | `#17171b` | Secondary buttons, empty progress segments | white text 17.9:1 |
| `--color-fill` | white 12% | Neutral chip ("1 min") | white text 16.6:1 / 14.3:1 |
| `--color-grid` | white 5% | Faint grid on the video cover | decorative |
| `--color-header-bg` | black 92% | Sticky top bar (blurred behind) | |
| `--color-scrim` | black 60% | Dims the paused animation | |
| `--color-border` | white 14% | Card edges, dividers | decorative (1.45:1) |
| `--color-border-strong` | white 36% | Edge of anything you can tap | 3.1:1 / 3.3:1 |
| `--color-text` | `#ffffff` | Headings, labels, button text | 21:1 / 19.4:1 |
| `--color-text-muted` | `#d6d6db` | Body copy | 14.5:1 / 13.4:1 |
| `--color-text-subtle` | `#a8a8b0` | Units, hints, secondary labels | 8.9:1 / 8.2:1 (7.1:1 on a selected tile) |
| `--color-accent` | `#e12ed2` | Brand magenta for shapes: selected edges, the first beat, big fills | 5.5:1 / 5.1:1 as an edge |
| `--color-accent-text` | `#f062e5` | Magenta **text**, and the focus ring | 7.6:1 / 7.0:1 (6.1:1 inside a chip) |
| `--color-accent-strong` | `#b8169f` | Fills with white text on top (primary button, lit beat) | white on it 5.75:1 |
| `--color-accent-strong-hover` | `#cc1bb2` | Hover of the above | white on it 4.8:1 |
| `--color-accent-soft` | magenta 16% | Selected and tinted backgrounds, chips | |
| `--color-accent-glow` | magenta 55% | Beat-pulse ring, play-button halo | decorative |
| `--color-on-accent` | `#ffffff` | Text and icons on accent fills | |
| `--gradient-accent` | `#ff1ee8` → accent → accent-strong | Accent words in the page title and closing title | darkest stop 3.65:1, so large text only |

**Pairing rules**

- Magenta text is always `--color-accent-text`. Use `--color-accent` for
  shapes and edges, not words.
- White text on magenta needs an `--color-accent-strong` fill. White on
  `--color-accent` is only 3.8:1.
- Use the gradient only on bold text of 32px or more.
- In "Increase contrast" mode (`prefers-contrast: more`):
  - `--color-border` goes to 40% white;
  - `--color-border-strong` goes to 70% white (9.6:1);
  - `--color-text-subtle` becomes `--color-text-muted`.

### Typography

Sizes are in rem (1rem = 16px at the default text size), so they follow the
reader's text-size setting. Inter is loaded from Google Fonts in weights 400, 600,
700 and 800 only.

| Token | Size at 100% | Use |
|---|---|---|
| `--font-size-sm` | 1rem · 16px | Units, badges, hints, chips. **The floor: nothing smaller.** |
| `--font-size-md` | 1.125rem · 18px | Buttons, labels, the brand name |
| `--font-size-base` | 1.25rem · 20px | Body text |
| `--font-size-lg` | 1.375rem · 22px | Lead paragraph, strong labels, the tap pad |
| `--font-size-xl` | 1.75rem · 28px | Card titles (h3), beat numbers, Step 3's speeds |
| `--font-size-2xl` | `clamp(2rem, 8vw, 2.625rem)` · 32→42px | Step titles (h2), closing title |
| `--font-size-3xl` | `clamp(2.5rem, 11vw, 4rem)` · 40→64px | Page title (h1) |
| `--font-size-number` | 2.5rem · 40px | BPM readouts |
| `--font-size-number-lg` | 3rem · 48px | Big counters (Step 1 pulse, Step 4 readout) |

| Token | Value | Use |
|---|---|---|
| `--font-weight-regular` / `-medium` / `-bold` / `-heavy` | 400 / 600 / 700 / 800 | Body / labels and hints / buttons and strong labels / titles and numbers |
| `--line-height-tight` | 1.1 | Headings, numbers |
| `--line-height-snug` | 1.3 | Labels, buttons, short lines |
| `--line-height-body` | 1.6 | Paragraphs |
| `--letter-spacing-tight` | −0.02em | Step titles. The h1 uses −0.03em. |

### Spacing and layout

A 4px grid: the token number × 4 = pixels.

`--space-1` 4 · `--space-2` 8 · `--space-3` 12 · `--space-4` 16 · `--space-5` 20 ·
`--space-6` 24 · `--space-8` 32 · `--space-10` 40 · `--space-12` 48 ·
`--space-14` 56 · `--space-18` 72

| Token | Value | Use |
|---|---|---|
| `--gutter` | 20px; **16px** under 400px; **32px** from 640px | Page side padding |
| `--card-padding` | 24px; **20px** under 400px | Inside cards |
| `--section-gap` | 56px | Above each step |
| `--stack-gap` | 20px | Between items in a centered card |
| `--content-width` | 760px | Maximum width of the page, gutters included (so text is at most 696px wide) |
| `--header-offset` | 96px + safe-area top | Where jumps land, just below the sticky top bar |

### Shape, sizes, focus and layers

| Token | Value | Use |
|---|---|---|
| `--radius-sm` / `-md` / `-lg` / `-xl` | 12 / 16 / 20 / 24px | Logo / beat cells, overview rows / tiles, "Next" / cards, video |
| `--radius-pill` | 999px | Buttons, chips |
| `--border-width` | 2px | Edges of interactive things (decorative edges are 1px) |
| `--tap-min` | 56px | Smallest touch target anywhere |
| `--tap-lg` | 72px | Main choices: tiles, "Next" |
| `--icon-sm` / `-md` / `-lg` / `-xl` / `-2xl` | 20 / 24 / 28 / 36 / 40px | Chips / buttons / icon buttons, feedback / tap pad, large circles / play button |
| `--focus-ring` | 3px solid `--color-accent-text` | Every keyboard focus |
| `--focus-offset` | 3px | Inside a clipping container, use `calc(var(--focus-offset) * -2)` to draw the ring inside |
| `--z-overlay` / `--z-header` | 2 / 10 | Paused overlay / sticky top bar |

### Motion

| Token | Value | Use |
|---|---|---|
| `--duration-instant` | 80ms | Beat highlights: must feel immediate |
| `--duration-fast` | 150ms | Hover, press |
| `--duration-base` | 250ms | Small state changes |
| `--duration-slow` | 400ms | Beat pulses, content swaps |
| `--duration-reveal` | 600ms | Sections fading in on scroll |
| `--ease-standard` | `ease` | Color and opacity changes |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Anything that pops or settles |
| `--press-scale` / `--press-scale-wide` | 0.97 / 0.985 | Buttons / wide tiles while pressed (both 1 under reduced motion) |

## 5. Components

The shared components are CSS classes in [`components.css`](../src/guide/design/components.css),
with thin React wrappers in [`components/ui.tsx`](../src/guide/components/ui.tsx).
Each wrapper passes through normal HTML props (`onClick`, `aria-*`,
`className`, …).

### Button

```tsx
<Button variant="primary" block icon={<Play aria-hidden />} onClick={start}>Start the beat</Button>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `'primary'` · `'secondary'` · `'ghost'` | `'primary'` | See below |
| `block` | boolean | false | Full width |
| `icon` / `iconEnd` | ReactNode | | Before / after the label. Always `aria-hidden`. |
| `active` | boolean | false | "On" look, for toggles whose **label changes** with the state |

| Variant | Use for | Examples |
|---|---|---|
| primary | The **one** main action in a card | Hear the beat · Start the beat · Start with step 1 |
| secondary | Supporting actions and toggles | Slower · Faster · Turn on beat sound · Pause · Try again |
| ghost | Quiet actions | Go back to step 1 · Step 4's sound toggle |

| State | Primary | Secondary | Ghost |
|---|---|---|---|
| Default | `accent-strong` fill, white text | raised surface, `border-strong` edge | `accent-text`, underlined |
| Hover (mouse only) | `accent-strong-hover` | magenta edge | white text |
| Pressed | shrinks to 97% | same | same |
| Keyboard focus | 3px magenta ring, 3px outside | same | same |
| On (`active` or `aria-pressed="true"`) | transparent, magenta edge | soft magenta fill, magenta edge | — |
| Disabled | 40% opacity, not-allowed cursor | same | same |

Every button is at least 56px tall with 18px bold text. There is no loading
state: nothing waits on the network after the page loads, and the animation
has its own placeholder.

| ✅ Do | ❌ Don't |
|---|---|
| Say what will happen: "Hear the beat", "Stop the sound" | "OK", "Toggle", "Sound" |
| Use one primary per card | Put two magenta buttons side by side |
| Pass `active` when the label already says the state | Add `aria-pressed` too ("Stop the sound, pressed" says it twice) |
| Use `aria-pressed` for a toggle whose label never changes | Rely on color alone to show "on" |
| Keep labels to about 20 characters (one line at 320px) | Write sentences in buttons |

### IconButton

```tsx
<IconButton label={c.next(next.name)} icon={<ChevronRight aria-hidden />} onClick={…} />
```

A round secondary button, 56×56 with a 28px icon. The `label` is required: it
is what screen readers say. It should name the result ("Next workout:
Sit-ups"), not the icon ("Right arrow"). Use it only for icons everyone
understands (‹ ›); otherwise use a Button with text.

### Card

```tsx
<Card center tone="glow" className="closing">…</Card>
```

| Prop | Effect | Use |
|---|---|---|
| *(default)* | surface, 1px hairline edge, 24px radius, `--card-padding` | Most content |
| `tone="accent"` | 2px `accent-strong` edge | Important notes (Stay safe) |
| `tone="glow"` | soft magenta light from the top | Endings (closing card) |
| `center` | column, centered, `--stack-gap` between items | Single-focus cards (Steps 1 and 4) |
| `flush` | no padding, clips its content | Edge-to-edge content (the workout demo) |
| `ref` | forwarded to the `<div>` | Used for in-view checks and scrolling |

Don't nest cards. Cards are never clickable; use a Tile for that.

### Chip

```tsx
<Chip>Step 2 of 5</Chip>   <Chip tone="neutral">1 min</Chip>
```

A small pill label. It never wraps and isn't interactive. Use the accent tone
for status ("Step 2 of 5", "A simple guide") and neutral for facts ("1 min").
Keep it to **12 characters**. It takes an optional `icon`.

### Tile (CSS only: `.tile`, `.tile--stack`)

A big tappable option: at least 72px tall, full width, with a 2px light edge
and a 20px radius. The workout picker's tiles are 64px, so all eight stay
compact on a phone. There's no React wrapper because each use needs different
semantics. The element and its ARIA decide the role; the class only decides the
look.

| Use | Element and ARIA | Selected look comes from |
|---|---|---|
| Workout picker | `<button role="radio" aria-checked>` in a `role="radiogroup"` | `aria-checked="true"` |
| Step 3 speed rows | `<button>`, a toggle with a changing label | `.is-selected` while playing |
| Step 4 answers | `<button>` | none: they're answers, not options |
| "Next: step N" | `<button>` | none |

The selected look is a magenta edge on a soft magenta background. On mouse hover
the edge turns magenta. Pressed, the tile shrinks to 98.5%. `.tile--stack`
puts the icon above the label, centered.

### IconCircle

```tsx
<IconCircle size="lg" tone="solid"><Check /></IconCircle>
```

| Size | sm | md | lg | xl |
|---|---|---|---|---|
| Circle / icon | 40 / 24px | 48 / 24px | 72 / 36px | 88 / 40px |

It is always decorative and renders with `aria-hidden`, so put the meaning in
the text next to it. The three tones:
- **solid** (magenta fill): play buttons and success checks;
- **soft** (tinted): lists and step numbers;
- **outline** (grey ring): neutral choices.

### BpmReadout

```tsx
<BpmReadout aria-live="polite" bpm={95} unit="beats per minute" word="Steady" />
```

| Prop | Default | Notes |
|---|---|---|
| `bpm` | | The number: 40px heavy, in `accent-text` |
| `unit` | | Shown under the number, in subtle 16px |
| `word` | | The pace word, 18px bold, e.g. "Steady" or "Steady · slowest" |
| `size` | `'md'` | `'lg'` makes the number 48px |
| `align` | `'center'` | `'start'` left-aligns it (used beside the Step 4 dot) |

- **Pop:** the number scales from 1.15 to 1 over 250ms whenever it changes.
  The pop is off under reduced motion.
- **Screen readers** hear "95 beats per minute Steady".
- **Live region:** add `aria-live="polite"` only when nothing else announces the
  change. Step 2 adds it; Step 4 doesn't, because its prompt already says the
  new speed.
- **Pace words** come from `paceWord()` in `exercises.ts`. The bands are fixed
  so the words mean the same thing everywhere:
  - under 80: **Slow**
  - 80–105: **Steady**
  - over 105: **Fast**

### Page components

| Component | What it does |
|---|---|
| `Topbar` | Sticky bar with the logo, the brand name, a chip and five progress segments. `current` is 0 for the intro, 1–5 for a step, and 6 for the closing ("All done"). The segments are decorative (`aria-hidden`), because the chip says the same thing in words. See [§6](#6-layout-and-breakpoints) for the brand name and screen size. |
| `StepSection` | The frame of every step: a "Step N of 5" badge, the `h2` title (the focus target for jumps, `tabIndex={-1}`), an optional `body`, the step's own content, then the "Next: step N" tile (not on the last step). The id and title come from `STEPS[n - 1]`. |
| `IntroVideo` | A branded cover with a big play button. Tapping it stops any beat, swaps in the player, moves focus to the player and calls `play()` inside the tap (see [§13](#13-embedding-in-the-mybeatspeed-app)). The video (`preload="none"`) and its poster don't download before the tap. Captions: set `content.video.captions`. |
| `RichText` | Turns `**this**` into **bold**. Nothing else; keep copy plain. |

## 6. Layout and breakpoints

```
Topbar          sticky, full width; its inner row lines up with the content column
.page           max 760px, centered; side padding = gutter (or the safe area, if larger)
  main
    #intro      hero (chip, h1, lead, duration, video) + overview card (role="navigation")
    #step-1 … #step-5   StepSection
    #closing
  footer
```

**Vertical rhythm**

| Gap | Size |
|---|---|
| Hero, top | 32px |
| Overview card, top | 40px |
| Each step, top | 56px |
| Step title → body | 16px |
| Body → step content | 24px |
| "Next" tile, top | 32px |
| Closing, top | 72px |
| Footer, top | 40px |
| Page, bottom | 48px |

### Page breakpoints (media queries)

There are only two. Media queries can't read CSS variables, so the widths are
written out where they're used, and listed in `tokens.css`.

| Screen width | What changes |
|---|---|
| under 400px | gutter 16px, card padding 20px, short brand name ("BeatSpeed") in the top bar |
| 400–639px | gutter 20px, card padding 24px, full brand name |
| 640px and up | gutter 32px |
| 760px and up | the page (gutters included) stops at 760px and centers; the top bar background stays full width |

### Component breakpoints (container queries, in rem)

Components change layout based on **their own width, measured in rem**. Because
of that they react to the reader's text size as well as the screen: at 200% text
a phone gets the narrowest layout. The widths below are at the default text size.

| Component (container) | Width | Layout |
|---|---|---|
| Step 2 (`workouts`) | under 16rem (256px) | one workout tile per row; 2 beats per row |
| | 16rem+ | tiles in 2 columns |
| | 16–20rem | tile icon above the name |
| | under 17rem (272px) | workout name on its own line, ‹ › below it |
| | 18rem+ (288px) | 4 beats per row (2-beat workouts keep 2) |
| | 20rem+ (320px) | tile icon beside the name; Slower and Faster side by side (below this they stack) |
| | 36rem+ (576px) | 4 tile columns; all 8 beats in one row; Slower · readout · Faster in one row; Sound and Pause side by side; side margins around the figure |
| Step 4 (`pace`) | 30rem+ (480px) | the three answers side by side |
| Top bar name (`topbar-name`) | under 9.75em | short name |
| | under 5.5em | no name; the logo stays (better than a cut-off name) |

**On real devices (default text size)**

| Screen | Workout picker | Beats per row | Slower / Faster |
|---|---|---|---|
| 320px (iPhone SE, 1st gen) | 2 columns, icon above | 4 | stacked |
| 360–430px (most phones) | 2 columns, icon beside | 4 | side by side |
| 768px (tablet) | 4 columns | all in one row | one row with the readout |

### Layout rules

- **Pick the right tool.** A layout switch inside a component is a container
  query in rem on that component's container. Page spacing uses the two media
  queries in `tokens.css`.
- **No fixed heights** on anything that holds text; use `min-height`.
- **Long words wrap.** `body` has `overflow-wrap: break-word`.
- **Jump targets clear the top bar.**
  - `.step` uses `scroll-margin-top: calc(var(--header-offset) - var(--section-gap))`,
    so its badge lands at 96px.
  - `.demo-card` uses `var(--header-offset)`.
  - For a new target, add `scroll-margin-top: var(--header-offset)`.
  - Scroll with `scrollToEl()` or `goToSection()` from `lib/hooks.ts`. Both
    respect reduced motion.
- **Safe areas.** `index.html` sets `viewport-fit=cover`. The top bar and the
  page padding use `env(safe-area-inset-*)`, so the page is correct whether or
  not the webview runs under the notch.
- **Tested** at these widths, with no horizontal scroll and no clipping:
  - 320, 360, 375, 412, 640, 768 and 1024px;
  - 150% and 200% text;
  - WCAG text spacing at 320, 360 and 375px.

## 7. Motion

| Element | Trigger | Animation | Duration · easing | With reduced motion |
|---|---|---|---|---|
| Sections | scroll into view | fade in and rise 28px | 600ms · `ease` / `ease-out` | fade only, 250ms |
| Beat pulse (Step 1 dot, Step 3 playing dot, Step 4 dot) | every beat | `beat-pop`: scale 1.18 → 1 with a glow ring | 400ms · `ease-out` | brightness flash (opacity 0.55 → 1) |
| Count cells (Step 1 numbers, Step 2 beats) | every beat | color swap | 80ms · `linear` | same: color only |
| Step 3 idle dots | always, while on screen | grow and shrink once per beat (60 ÷ BPM s) | `ease-out`, looping | fade in and out at the same tempo |
| Tap ripple (Step 1) | each tap | flash, 55% → 0 | 400ms · `ease-out` | same: opacity only |
| Streak dots (Step 1) | tap on the beat | fill + scale to 1.15 | 250ms · `ease` | fill only |
| BPM number | value changes | `num-pop`: scale 1.15 → 1 | 250ms · `ease-out` | none |
| Workout animation | workout changes | fade in | 400ms · `ease` | none |
| Pace result (Step 4) | found | fade in | 400ms · `ease` | same: opacity only |
| "Next" arrow | step scrolls into view | nudges down twice, after 0.8s | 1.4s · `ease` | none |
| Video play button | hover (mouse) / press | scale 1.06 / 0.97 | 150ms · `ease` | none |
| Buttons / tiles | pressed | scale 0.97 / 0.985 | 150ms · `ease` | none |
| Hover (mouse only) | pointer over | edge or fill color | 150ms · `ease` | same |
| Progress segments | section changes | color | 400ms · `ease` | same |
| Page scroll (jumps) | "Next", overview, picker | smooth scroll | browser | instant jump |

**Rules**

- Use the duration and easing tokens. Beat feedback must change within 80ms
  (`--duration-instant`) or it feels late.
- Every animation needs a `prefers-reduced-motion` answer. Remove the movement
  (scale, translate) and keep the meaning (a fade or a color change). Put the
  override right next to the animation.
- Animate `transform` and `opacity` only, never layout properties.
- **Nothing may flash more than 3 times a second** (WCAG 2.3.1), so beat
  visuals must stay at or below 180 BPM. Today's maximum is 145.
- Hover styles go inside `@media (hover: hover)` so they never stick after a tap.

## 8. Sound and timing

- **One audio engine.** `lib/audio.ts` owns a single `AudioContext`.
  - A click is a 70ms blip: 1100 Hz on the first beat of each count, 750 Hz
    on the others.
  - Clicks are scheduled on the audio clock, so a busy main thread can't make
    them wobble.
- **Unlocking.** iOS only allows sound that a tap starts directly, so
  `unlockAudio()` must run inside the tap. `useSoundOwner` does this for you.
- **One sound at a time.** `useSoundOwner(id)` returns `[isOn, setOn]`.
  - Turning one source on stops every other source and pauses any `<video>`.
  - When the intro video starts, it calls `stopAllSound()`.
- **The beat clock.** `useBeatClock(bpm, count, { active, sound })` returns
  `{ beat, offsetFromBeat }`.
  - The visual count runs on drift-corrected timers.
  - The sound is queued one beat ahead on the audio clock.
  - `offsetFromBeat(time)` scores a tap, allowing for speaker and Bluetooth
    delay (`outputLatency`) when sound is on.
- **Step 2 is frame-locked.** There, the Remotion player keeps time. Each click
  is scheduled from the player's current frame (`armTick`), so sound and picture
  can't drift apart. Changing the speed seeks to the same point in the move, so
  the figure never jumps.
- **Manners.** Every clock runs only while its card is on screen
  (`useInView`) **and** the app is in the foreground (`usePageVisible`). Copy
  this pattern: `active: inView && visible && …`.
- **Tap scoring (Step 1).**
  - It uses the time of `pointerdown`/`keydown`, not `click`, which fires on
    release and is too late.
  - A tap within ±150ms of the beat counts as "on the beat". Four in a row wins.
  - A second tap within 200ms is ignored.
  - On Android, each tap also gives a light 12ms buzz. The browser allows
    this only after a first tap has finished, so the very first touch of a
    visit can't buzz.

## 9. The steps, state by state

### Intro
- **Hero:** chip "A simple guide", then the h1 "Train to *the beat.*" (the
  accent words use the gradient), the lead paragraph and "Takes about 5 minutes".
- **Video:** the cover shows a play button and "Watch the short video · 1 min".
  Tapping it plays the video inline, with native controls.
- **Overview card:** five rows that jump to each step and focus its title,
  plus a primary "Start with step 1" button.

### Step 1 · Music has a beat
| State | What's on screen | Notes |
|---|---|---|
| Idle | A dot counting 1-2-3-4 at 60 BPM (beat 1 brighter), with the numbers lighting up below | Silent. Runs only while visible. |
| Sound on | Button reads "Stop the sound" (outline look), with a hint about volume and silent mode | Starting it stops any other beat |
| Tap: on the beat | ✓ "On the beat!" in magenta, a magenta flash, one more streak dot | Window ±150ms |
| Tap: early / late | "A little early. Wait for the light." / "A little late…", grey flash, streak resets | |
| Done | "You've got it! That's moving to the beat." in larger text, 4 dots filled | 4 in a row |

### Step 2 · Move on the beat
| Part | Behavior |
|---|---|
| Picker | 8 tiles in a radio group. Tapping one selects it and scrolls the demo into view if the card's top is off screen or below 35% of the screen. With a keyboard: one Tab stop, and the arrow keys move the selection. |
| Demo head | ‹ › go through the workouts and wrap around. "Workout N of 8" and the name are announced. |
| Stage | Square Remotion animation, loaded lazily. Until it arrives, a same-size "Loading the workouts…" box holds its place, so nothing jumps. It fades in on change. |
| Count | One cell per beat word (2, 4 or 8); the current beat is lit. Screen readers get the words once, as a sentence. |
| Speed | Slower / Faster change the speed by 5 BPM within the workout's range, and disable at the limits. The readout adds "· slowest" / "· fastest" there. The figure keeps its place in the move. |
| Sound | "Turn on beat sound" / "Turn off beat sound" (secondary, `active` when on). The clicks are locked to the animation frames. |
| Pause | "Pause" / "Play". While paused, the stage is dimmed and shows "Paused. Tap to play" (tap anywhere on the stage; keyboard users use the Play button). |
| Auto-pause | The animation stops when scrolled away or when the app goes to the background. |

### Step 3 · The beat sets your speed
Three rows: Slow 70, Steady 90 and Fast 110.

| State | Behavior |
|---|---|
| Idle | The dot pulses gently at that row's tempo. The row says "Tap to hear". |
| Playing | The row looks selected, plays its beat with sound, the dot pops on each beat, and the row reads "Playing. Tap to stop". |
| Another row tapped | The first row stops, and the new one plays. |

### Step 4 · Find your pace
| State | What's on screen | Focus |
|---|---|---|
| Idle | "Sit or stand, and march your feet in place…", then a primary "Start the beat" | |
| Going | A pulsing dot, the big readout (starts at 100), and the prompt "March along. How does it feel?". Three answers: **Too hard** (−10) · **Just right** · **Too easy** (+10). A ghost sound toggle sits below. | Moves to the prompt |
| At a limit | The prompt says "This is the slowest speed. Take a rest if you need one." (60) or "This is the fastest speed here." (140) | |
| Found | ✓, then "Your pace today: **N beats per minute**", an explanation, and a secondary "Try again" (restarts at 100) | Moves to the result |

### Step 5 · Stay safe
Four rows, each a soft icon circle plus one sentence, inside an accent card. The
page doesn't change them.

### Closing
A glow card with the logo, "Bring the beat to *your music.*" and a ghost "Go
back to step 1".

## 10. Content and copy

- **All copy lives in [`content.ts`](../src/guide/content.ts).** Workout names,
  how-to lines and beat words live in [`exercises.ts`](../src/guide/exercises.ts).
  Change words there, never in components.
- **Bold:** `**double asterisks**` works in the step bodies,
  `step1.caption`, `step4.intro` and `step4.found` (they're rendered with
  `RichText`). Anywhere else the asterisks would show, so wrap that text in
  `<RichText>` first.
- **Numbers and names:** text with a number or a name in it is a function
  (`step: (n) => \`Step ${n} of 5\``).
- **The step count** comes from `STEPS.length`, so "5 easy steps" and "Step 2
  of 5" update by themselves. **"Takes about 5 minutes"** does not.

**Writing style:** short sentences, everyday words, one idea per line. Say
"beats per minute" in full. The abbreviation **BPM** is introduced in Step 1 and
used only where space is tight (Step 3's rows). Talk to the reader ("you"), and
be encouraging, never judging.

**Length limits** (so everything fits at 320px with default text):

| Text | Limit | Why |
|---|---|---|
| Step title (`STEPS`) | about 28 characters | at most two lines on a small phone |
| Button label | about 20 characters | one line in a full-width button |
| Chip | 12 characters | chips never wrap; the top bar chip shares its row with the brand |
| Brand / short brand | about 18 / 10 characters | check the top bar at 320, 375 and 400px |
| Workout name | 10 characters | two tiles per row |
| Beat word | 9 characters, one or two words | four cells per row |
| Beats per count | 2, 4 or 8 | the count grid is built for these |
| How-to line | one sentence | read while the figure moves |
| Pace hints ("Go slower") | about 16 characters | sit under the answer |

**Translating:**
- Everything visible is in `content.ts` and `exercises.ts`. Also update
  `lang` and the description in `index.html`.
- German and French usually run about 30% longer, so re-check the limits.
- Right-to-left languages aren't supported yet: a few styles use left and
  right.

## 11. Extending the guide

### Add a workout
1. **Figure.** Make a `*Figure.tsx` in `src/remotion-components/` (see the
   README's animation section), or reuse an existing one.
2. **Type.** Add its id to `WorkoutType` in `src/types.ts`.
3. **Composition.** Add a `case` to `Figure` in `src/guide/demo/DemoComposition.tsx`.
4. **Data.** Add an entry to `GUIDE_EXERCISES` in `src/guide/exercises.ts`:
   - `name` and `howTo`;
   - `beatWords`: **2, 4 or 8 words**, matching the figure's timing;
   - `beatsPerRep`;
   - `defaultBpm`, `minBpm` and `maxBpm` (keep them **≤ 180**; see §7);
   - `frame.top` and `frame.scale` to position the figure in its 1080×1080 square.
5. **Icon.** Add it to `ICONS` in `src/guide/steps/Step2Move.tsx`. TypeScript
   reports an error until you do.
6. **Check:**
   - the beat words line up with the movement;
   - the picker at 320px and 768px (a 9th tile leaves a gap in the 2- and
     4-column grids, so consider the count);
   - the README table.

### Add a step
1. Add `{ id: 'step-6', title: '…' }` to `STEPS` in `content.ts`, and its copy
   as `step6` in `content`.
2. Create `steps/Step6Name.tsx` and `Step6Name.css`, importing the CSS from
   the TSX.
3. Render `<StepSection n={6} body={content.step6.body}><Step6Name /></StepSection>`
   in `GuidePage.tsx`, in order.
4. These update themselves:
   - the top bar chip and progress;
   - the overview list;
   - the "Next" buttons;
   - the deep link `#step-6`;
   - "N easy steps".
5. Update by hand: `hero.duration` ("Takes about 5 minutes") and the README.
6. If the step makes sound, use `useSoundOwner('step-6')` and `useBeatClock`,
   with `active` gated on `useInView` and `usePageVisible`.

### Add a shared component
1. Add the class to `components.css`, and list it in the header comment.
2. Use tokens only.
3. Add a wrapper to `ui.tsx` if it's used from more than one place.
4. Document it in §5: props, variants, states, do's and don'ts.

## 12. Accessibility

**Target:** WCAG 2.1 AA. Targets are 56px or more, which also meets WCAG 2.2's
target size (24px) and the AAA level (44px).

### Rules for every change
1. Use real elements: `<button>` for actions, `<a href>` for jumps. Never a
   clickable `<div>`.
2. Every icon is `aria-hidden`. Icon-only buttons get a `label` that names the
   result.
3. Take text colors only from the token table.
4. Never remove the focus ring. Inside a clipping container, draw it inside
   (negative offset).
5. If a change of state removes the element that has focus, move focus to the
   new content (see the focus table below).
6. Announce changes people cause but might not see, with
   `aria-live="polite"`, and only once: don't announce the same change in two
   places.
7. Moving things need a reduced-motion version, and nothing flashes more than
   3 times a second.
8. Nothing makes sound without a tap, and every sound can be stopped where it
   was started.
9. Check 320px width and 200% text.

### Keyboard
| Where | Keys | Result |
|---|---|---|
| Everywhere | Tab / Shift+Tab | Moves through the controls in reading order |
| Buttons, links | Enter / Space | Activates |
| Workout picker | one Tab stop; ← ↑ / → ↓ | Previous / next workout (wraps). The selection follows focus. |
| Tap pad (Step 1) | Space or Enter | Counts as a tap at key-down; holding the key doesn't repeat |
| Video | after starting | Focus is on the player; its native controls work |
| Workout animation | none | The player's own shortcuts are off; use the Pause button |

There are no dialogs and no focus traps.

### Focus management
| Action | Focus goes to |
|---|---|
| Overview row, "Next: step N", "Start with step 1", "Go back to step 1", a deep link | That step's title (`h2`, no visible ring) |
| Video cover tapped | The video player |
| Step 4 "Start the beat" / "Try again" | The prompt ("March along…") |
| Step 4 "Just right" | The result ("Your pace today…") |
| Workout picker arrow keys | The newly selected tile |

### What screen readers hear
| Element | Role and name | Live? |
|---|---|---|
| Top bar | banner; "BeatSpeed Training", "Step 2 of 5" | no (it would be chatty) |
| Overview | navigation "How it works, in 5 steps" | |
| Each step | region named by its title | |
| Step 1 pulse | hidden; the caption says "60 beats per minute: one beat every second" | |
| Step 1 feedback | "On the beat!", "A little early…" | polite |
| Step 1 streak | image "2 of 4 on the beat in a row" | |
| Workout picker | radio group "Choose a workout:", 8 radios | |
| Demo head | "Workout 3 of 8, Push-ups" | polite |
| Animation | image "Push-ups: an animated figure moving in time with the beat" | |
| Count | "The count: Down, Down, Up, Up" (once; the lit cells are hidden) | |
| Speed | group "Speed"; "95 beats per minute Steady" | polite |
| Step 4 prompt | "Slower: now 90 beats per minute. How does it feel?" | polite |
| Logo, icons, progress bar | hidden | |

### Audit, 16 November 2026 (WCAG 2.1 AA)

**Method:**
- automated checks in the browser (names, roles, contrast, target sizes);
- a keyboard walk-through;
- an accessibility-tree review of all 25 stops;
- 200% text and WCAG text spacing at 320–1024px;
- reduced motion and increased contrast.

**Fixed in this pass**

| Issue | WCAG | Fix |
|---|---|---|
| Focus ring on the video cover and player clipped by the rounded card | 2.4.7 | Ring drawn inside |
| Focus lost when Step 4's buttons and the video cover disappear | 2.4.3 | Focus moves to the new content |
| 200% text: sideways scrolling; demo card clipped by 39px | 1.4.4, 1.4.10 | Container queries in rem, wrapping, `break-word` |
| Text-spacing override: Slower / Faster clipped by 4px at 320px | 1.4.12 | They stack below 20rem |
| Headline gradient ended at 2.9:1 | 1.4.3 | Ends at `accent-strong` (3.65:1, large text) |
| Count grid read as an empty list | 1.3.1 | One sentence for screen readers; the grid is hidden |
| Speeds read as "90beats per minute" | 1.3.1 | Spaces between the parts |
| Top bar name cut off with "…" on small phones | design | Short name under 400px; none rather than cut off |
| "Just right" looked pre-selected | design | Same style as the other answers |
| Video could fail to start with sound in app webviews | robustness | `play()` runs inside the tap |
| First touch on the tap pad tried to vibrate before the browser allows it (console error) | robustness | Vibrate only after a first completed tap |
| Deep links landed 28px off, or glided | design | Shown in place, then an instant jump after fonts load |

**Open items**

| Item | WCAG | What to do |
|---|---|---|
| Captions for the intro video | 1.2.2 | If the video has speech, add a WebVTT file and set `content.video.captions`. If it's music only, nothing is needed. |
| Information shown only in the video | 1.2.5 | If the video shows anything the page text doesn't say, add it to the page (or provide audio description). |
| Step 1 and Step 3 pulses start by themselves, with no pause | 2.2.2 | We treat them as essential (they *are* the beat being taught). They stop off screen and become a fade under reduced motion. If a reviewer disagrees, add a pause toggle to Step 1. |
| Not tested with real VoiceOver or TalkBack, on real phones, or by ear | — | See §14 |

## 13. Embedding in the MyBeatSpeed app

### Opening the guide
- Load the deployed URL in a full-screen webview. To open at a step, add
  `#step-1` … `#step-5`: the page opens at that step and focuses its title.
  Unknown hashes are ignored.
- The page needs no runtime permissions, cookies, storage or JavaScript
  bridge. (Android's VIBRATE permission is optional; see below.) It never
  navigates away or opens links.

### iOS (WKWebView)
| Setting | Why |
|---|---|
| `configuration.allowsInlineMediaPlayback = true` | Without it, the intro video jumps to full screen. |
| `mediaTypesRequiringUserActionForPlayback`: leave the default (`.all`) | Every sound starts from a tap. |
| `isOpaque = false`, `backgroundColor = .black` (and on `scrollView`) | Avoids a white flash before the page paints. |
| Audio session category | Beat clicks use Web Audio, which is **silent when the ring/silent switch is on** unless the app's `AVAudioSession` category is `.playback`. `.playback` makes the clicks always audible, but it also stops other apps' music. Decide with product. The page already tells people to check silent mode. |
| Text size | WKWebView doesn't follow the iPhone's text size by itself. If you want it to, scale the page (for example with `pageZoom`) from `preferredContentSizeCategory`. The layout is tested to 200%. |
| Safe areas | Nothing needed. Edge to edge, the page pads itself; inside the safe area, the insets are 0. |

### Android (WebView)
| Setting | Why |
|---|---|
| `settings.javaScriptEnabled = true` | Required. |
| `mediaPlaybackRequiresUserGesture`: leave `true` | Every sound starts from a tap. |
| `WebChromeClient.onShowCustomView` / `onHideCustomView` | Needed for the video's full-screen button. Without it, that button does nothing. |
| `<uses-permission android:name="android.permission.VIBRATE"/>` | For the light buzz on Step 1 taps. Without it, there's no buzz; test once on a device. |
| `setBackgroundColor(Color.BLACK)` | Avoids a white flash. |
| `settings.textZoom` | Defaults to 100. To follow the phone's font size, set it from `fontScale × 100` and check on a device. |

### Both platforms
- **Theme:** dark only (`color-scheme: dark`, `theme-color` black). The page
  doesn't follow the system light or dark setting.
- **Fonts:** Inter comes from Google Fonts. Offline, or under a strict
  Content Security Policy, it falls back to the system font, and the layout
  still works. Self-hosting is recommended (§14).
- **Caching:**
  - Vite fingerprints the JS and CSS file names, so they can be cached forever.
  - Serve `index.html` without long caching.
  - Files in `public/` (video, poster, logo) aren't fingerprinted. When you
    replace one, give it a new file name and update `content.ts`.
- **Data use:**
  - on open: about 80 kB of gzipped code, plus the logo (20 kB) and the Inter
    font files;
  - about 100 kB more for the animation;
  - 3.1 MB only if the video is played.

## 14. Known gaps and follow-ups

| Item | Why it matters | Where |
|---|---|---|
| Re-render the intro video in MyBeatSpeed magenta | It predates the magenta palette | `public/videos/` |
| Add captions if the video has speech | WCAG 1.2.2 | `content.video.captions` |
| Delete the unused 12.7 MB master `beatspeed-intro.mp4` | It's copied into every deploy, and nothing uses it | `public/videos/` |
| Test on real phones (iOS WKWebView, Android WebView), with VoiceOver and TalkBack, and **by ear** (click timing, Bluetooth delay) | Only browser emulation has been done | |
| Self-host Inter (for example with `@fontsource/inter`) | No Google request (privacy, GDPR); works offline and under a strict CSP | `index.html` |
| Link the closing card into the app's music feature | Today the page ends without a next action in the app | `GuidePage.tsx` closing; needs the app's URL scheme |
| Decide the iOS silent-switch behavior | See §13 | host app |
| Check the Remotion license | Remotion needs a paid company license above a certain company size; `acknowledgeRemotionLicense` only hides the console notice. See remotion.dev/license. | `demo/DemoPlayer.tsx` |
| `src/useMetronome.ts` | Standalone metronome hook, kept on purpose for reuse; the guide doesn't use it | |

## 15. Checklist for every change

- [ ] **Tokens only:** no new color or size literals, and the grep in §4 prints
      nothing.
- [ ] **Copy:** new copy is in `content.ts` and within the length limits (§10).
- [ ] **Widths:** checked at 320, 375 and 768px, at **200% text**, and with
      WCAG text spacing.
- [ ] **Keyboard:**
  - Tab through the change; focus is always visible.
  - Focus never disappears when content swaps.
- [ ] **Reduced motion:** turned on (DevTools → Rendering → Emulate CSS
      prefers-reduced-motion). Nothing slides or grows, and the beat still shows.
- [ ] **Sound:**
  - Only one sound plays at a time.
  - It stops when scrolled away and when the app is in the background.
  - Nothing plays without a tap.
- [ ] **Build:** `npm run lint` and `npm run build` are clean, and the dev
      console has no `[tokens]` warning.
- [ ] **Docs:** this document is updated if you added a token, component,
      breakpoint or step.
