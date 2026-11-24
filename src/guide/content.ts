/**
 * Every word on the guide page lives here, so copy can be edited (or
 * translated) without touching layout or logic.
 *
 * - Wrap words in **double asterisks** to make them bold.
 * - Functions are for text with numbers or names in it.
 * - Workout names, how-to lines and beat words are in ./exercises.ts.
 *
 * Writing style: short sentences, everyday words, one idea per line. The page
 * is read by people of all ages, including older adults.
 */

export const STEPS = [
  { id: 'step-1', title: 'Music has a beat' },
  { id: 'step-2', title: 'Move to the beat-count' },
  { id: 'step-3', title: 'Find and set your pace' },
  { id: 'step-4', title: 'Stay safe' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

export const content = {
  brand: 'BeatSpeed Training',
  /** Top bar on phones under 400px wide, where the full name would be cut off. */
  brandShort: 'BeatSpeed',

  topbar: {
    /** Top bar before step 1. Empty: no chip there. */
    intro: '',
    step: (n: number) => `${n} of ${STEPS.length}`,
    done: 'All done',
  },

  hero: {
    eyebrow: 'A simple guide',
    titleStart: 'Train to',
    titleAccent: 'the beat.',
    lead:
      'Beat-speed training is defined as exercising in time to music pace or beat. The beat tells you when to move, assisting your ability to maintain fitness movement throughout your workout.',
  },

  video: {
    src: '/videos/intro-rev8-720.mp4',
    poster: '/videos/intro-rev8-poster.jpg',
    label: 'Watch the short video',
    length: '1 min',
    /** Captions (WebVTT). Required if the video has speech, e.g.
     *  '/videos/intro-rev8.en.vtt'. Leave empty for none. */
    captions: '' as string,
  },

  overview: {
    label: 'How it works',
    start: 'Start with 1',
  },

  step: {
    badge: (n: number) => `${n} of ${STEPS.length}`,
    next: (n: number) => `Next: ${n} of ${STEPS.length}`,
  },

  step1: {
    body:
      'The beat is the steady pulse you tap your foot to. We count how many beats happen in one minute. This is called **beats-per-minute**, or **BPM**.',
    caption: 'This is **60 beats-per-minute**: one beat every second.',
    /** The one-minute bar: one block fills on every beat. */
    minute: 'One minute',
    minuteStart: '0 sec',
    minuteEnd: '60 sec',
    beatsSoFar: (n: number) => `${n} ${n === 1 ? 'beat' : 'beats'}`,
    hear: 'Hear the beat',
    stopSound: 'Stop the sound',
    soundHint: 'Can’t hear it? Turn up the volume, and check your phone isn’t on silent.',
  },

  step2: {
    body:
      'Each beat tells you when to make your next move. Tap a workout and watch how every movement lands on the beat. **More beats-per-minute means faster.** Fewer means slower.',
    choose: 'Choose a workout:',
    loading: 'Loading the workouts…',
    previous: (name: string) => `Previous workout: ${name}`,
    next: (name: string) => `Next workout: ${name}`,
    count: (words: readonly string[]) => `The count: ${words.join(', ')}`,
    /** Label for the 4-count / 2-count choice (push-ups, dips). */
    countGroup: (name: string) => `How to count ${name}`,
    /** Screen-reader description of the animation. */
    stageLabel: (name: string) => `${name}: an animated figure moving in time with the beat`,
    slower: 'Slower',
    faster: 'Faster',
    speedGroup: 'Speed',
    unit: 'beats-per-minute',
    slowest: 'slowest',
    fastest: 'fastest',
    turnSoundOn: 'Turn on beat sound',
    turnSoundOff: 'Turn off beat sound',
    pause: 'Pause',
    play: 'Play',
    paused: 'Paused. Tap to play',
  },

  step3: {
    body:
      'Every workout starts at a suggested speed. Try it, then listen to your body and go slower or faster. Let’s try it together now.',
    intro: 'Sit or stand, and **march your feet in place**, one step on each beat.',
    start: 'Start the beat',
    prompt: 'March along. How does it feel?',
    unit: 'beats-per-minute',
    tooHard: 'Too hard',
    tooHardHint: 'Go slower',
    justRight: 'Just right',
    justRightHint: 'Keep this speed',
    tooEasy: 'Too easy',
    tooEasyHint: 'Go faster',
    nowSlower: (bpm: number) => `Slower: now ${bpm} beats-per-minute. How does it feel?`,
    nowFaster: (bpm: number) => `Faster: now ${bpm} beats-per-minute. How does it feel?`,
    atSlowest: 'This is the slowest speed. Take a rest if you need one.',
    atFastest: 'This is the fastest speed here.',
    turnSoundOn: 'Turn sound on',
    turnSoundOff: 'Turn sound off',
    found: (bpm: number) => `Your pace today: **${bpm} beats-per-minute**`,
    foundNote:
      'That’s how it works: start at a suggested speed, then go slower or faster until it feels right. Your pace can change from day to day, and that’s fine.',
    again: 'Try again',
  },

  step4: {
    items: [
      { icon: 'form', text: 'Form first. Beat second.' },
      { icon: 'stop', text: 'Stop and rest if you experience pain, dizziness, or shortness of breath.' },
      { icon: 'rest', text: 'It is always okay to slow down or take a break.' },
      { icon: 'doctor', text: 'Consult your doctor before beginning any new exercise routine.' },
    ],
  },

  closing: {
    titleStart: 'Bring the beat to',
    titleAccent: 'your music.',
    body:
      'MyBeatSpeed lets you change the speed of your own songs, so the music you love can match your training pace.',
    back: 'Back to the start',
  },

  footer: (year: number) => `© ${year} BeatSpeed Training`,
} as const;
