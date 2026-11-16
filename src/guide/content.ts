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
  { id: 'step-2', title: 'Move on the beat' },
  { id: 'step-3', title: 'The beat sets your speed' },
  { id: 'step-4', title: 'Find your pace' },
  { id: 'step-5', title: 'Stay safe' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

export const content = {
  brand: 'BeatSpeed Training',
  /** Top bar on phones under 400px wide, where the full name would be cut off. */
  brandShort: 'BeatSpeed',

  topbar: {
    intro: `${STEPS.length} easy steps`,
    step: (n: number) => `Step ${n} of ${STEPS.length}`,
    done: 'All done',
  },

  hero: {
    eyebrow: 'A simple guide',
    titleStart: 'Train to',
    titleAccent: 'the beat.',
    lead:
      'BeatSpeed Training means exercising in time with a beat, like music. The beat tells you when to move, so you keep a steady pace from start to finish.',
    duration: 'Takes about 5 minutes',
  },

  video: {
    src: '/videos/beatspeed-intro-720.mp4',
    poster: '/videos/beatspeed-intro-poster.jpg',
    label: 'Watch the short video',
    length: '1 min',
    /** Captions (WebVTT). Required if the video has speech, e.g.
     *  '/videos/beatspeed-intro.en.vtt'. Leave empty for none. */
    captions: '' as string,
  },

  overview: {
    label: `How it works, in ${STEPS.length} steps`,
    start: 'Start with step 1',
  },

  step: {
    badge: (n: number) => `Step ${n} of ${STEPS.length}`,
    next: (n: number) => `Next: step ${n}`,
  },

  step1: {
    body:
      'The beat is the steady pulse you tap your foot to. We count how many beats happen in one minute. This is called **beats per minute**, or **BPM**.',
    caption: 'This is **60 beats per minute**: one beat every second.',
    hear: 'Hear the beat',
    stopSound: 'Stop the sound',
    soundHint: 'Can’t hear it? Turn up the volume, and check your phone isn’t on silent.',
    tapTitle: 'Now you try',
    tapButton: 'Tap on the beat',
    tapIdle: 'Tap the big button each time the circle lights up.',
    tapOn: 'On the beat!',
    tapDone: 'You’ve got it! That’s moving to the beat.',
    tapEarly: 'A little early. Wait for the light.',
    tapLate: 'A little late. Tap right as it lights up.',
    streak: (n: number, goal: number) => `${n} of ${goal} on the beat in a row`,
  },

  step2: {
    body:
      'Each beat tells you when to make your next move. Tap a workout and watch how every movement lands on the beat. The numbers light up as you count along.',
    choose: 'Choose a workout:',
    loading: 'Loading the workouts…',
    counter: (n: number, total: number) => `Workout ${n} of ${total}`,
    previous: (name: string) => `Previous workout: ${name}`,
    next: (name: string) => `Next workout: ${name}`,
    count: (words: readonly string[]) => `The count: ${words.join(', ')}`,
    /** Screen-reader description of the animation. */
    stageLabel: (name: string) => `${name}: an animated figure moving in time with the beat`,
    slower: 'Slower',
    faster: 'Faster',
    speedGroup: 'Speed',
    unit: 'beats per minute',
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
      'More beats per minute means you move faster. Fewer beats per minute means you move slower. The movement stays the same, only the speed changes. **Tap a speed to hear it.**',
    speeds: [
      { bpm: 70, word: 'Slow', note: 'Relaxed and easy' },
      { bpm: 90, word: 'Steady', note: 'A comfortable, even pace' },
      { bpm: 110, word: 'Fast', note: 'Quicker, more effort' },
    ],
    tapToHear: 'Tap to hear',
    playing: 'Playing. Tap to stop',
    unit: 'BPM',
  },

  step4: {
    body:
      'Every workout starts at a suggested speed. Try it, then listen to your body and go slower or faster. Let’s try it together now.',
    intro: 'Sit or stand, and **march your feet in place**, one step on each beat.',
    start: 'Start the beat',
    prompt: 'March along. How does it feel?',
    unit: 'beats per minute',
    tooHard: 'Too hard',
    tooHardHint: 'Go slower',
    justRight: 'Just right',
    justRightHint: 'Keep this speed',
    tooEasy: 'Too easy',
    tooEasyHint: 'Go faster',
    nowSlower: (bpm: number) => `Slower: now ${bpm} beats per minute. How does it feel?`,
    nowFaster: (bpm: number) => `Faster: now ${bpm} beats per minute. How does it feel?`,
    atSlowest: 'This is the slowest speed. Take a rest if you need one.',
    atFastest: 'This is the fastest speed here.',
    turnSoundOn: 'Turn sound on',
    turnSoundOff: 'Turn sound off',
    found: (bpm: number) => `Your pace today: **${bpm} beats per minute**`,
    foundNote:
      'That’s how it works: start at a suggested speed, then go slower or faster until it feels right. Your pace can change from day to day, and that’s fine.',
    again: 'Try again',
  },

  step5: {
    items: [
      { icon: 'form', text: 'Good form matters more than keeping up with the beat.' },
      { icon: 'stop', text: 'If you feel pain, dizzy or out of breath, stop and rest.' },
      { icon: 'rest', text: 'It is always fine to slow down or take a break.' },
      { icon: 'doctor', text: 'Check with your doctor before starting a new exercise routine.' },
    ],
  },

  closing: {
    titleStart: 'Bring the beat to',
    titleAccent: 'your music.',
    body:
      'MyBeatSpeed lets you change the speed of your own songs, so the music you love can match your training pace.',
    back: 'Go back to step 1',
  },

  footer: (year: number) => `© ${year} BeatSpeed Training`,
} as const;
