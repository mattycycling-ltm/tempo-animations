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
    src: '/videos/intro-rev10-720.mp4',
    poster: '/videos/intro-rev10-poster.jpg',
    label: 'Watch the short video',
    length: '1 min',
    /** Captions (WebVTT). Required if the video has speech, e.g.
     *  '/videos/intro-rev10.en.vtt'. Leave empty for none. */
    captions: '' as string,
  },

  /** Short card before "How it works": their own character, made on lab.html. */
  character: {
    title: 'Meet your character',
    previous: (name: string) => `Previous workout: ${name}`,
    next: (name: string) => `Next workout: ${name}`,
    art: (workout: string) => `Your character doing ${workout.toLowerCase()}`,
    customize: 'Customize character',
    pick: 'Pick a character',
    skin: 'Skin',
    hair: 'Hair colour',
    top: 'Top colour',
    view: 'View',
    viewNote: 'Jump rope and squats can be seen from the front. The other workouts are always shown from the side.',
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
    caption: 'This is **80 beats-per-minute**, counted 1, 2, 3, 4.',
    fourCount:
      'Most fitness music has a **4\u2011count** or **4/4** signature. Practice and get used to finding the repetitive 4\u2011count beat within the fitness tracks you listen to.',
    hear: 'Hear the beat',
    stopSound: 'Stop the sound',
    soundHint: 'Can’t hear it? Turn up the volume, turn off mute.',
  },

  step2: {
    body:
      'The beat-count tells you how many beats to an exercise or movement. Tap one of the below exercises and see how each activity is performed to the beat-count. **Higher beats-per-minute:** faster pace. **Lower beats-per-minute:** slower pace.',
    choose: 'Choose an exercise:',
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
    turnSoundOn: 'Turn on beat sound',
    turnSoundOff: 'Turn off beat sound',
    pause: 'Pause',
    play: 'Play',
    paused: 'Paused. Tap to play',
    /** Jump rope and squats can show the person's own character (made on lab.html). */
    figureGroup: 'Who does the workout',
    myCharacter: 'My character',
    stickFigure: 'Stick figure',
    makeCharacter: 'Make your own character',
  },

  step3: {
    body:
      'You’ve learned how to move to the beat-count. Now it’s time to **train to the beat!** Choose a workout, select music from the app, and match the beat-speed to your exercise’s beats-per-minute.',
    lead:
      'If this is new to you, these basic workouts are a great place to begin. Start at a level that feels comfortable and gradually build your repetitions, duration, or both. As you progress, explore online training with your MBS Spotlight instructor and discover new ways to incorporate music-fitness into your workouts.',
    listTitle: 'As a start:',
    workouts: [
      { id: 'walking', name: 'Walking', where: 'Outside or on a treadmill', amount: '5-20 minutes as a start' },
      { id: 'abs', name: 'Sit-ups', where: 'Home or gym', amount: '3 sets of 3-10' },
      { id: 'pushups', name: 'Push-ups', where: 'Home or gym', amount: '3 sets of 3-10' },
      { id: 'running', name: 'Running', where: 'Outside or on a treadmill', amount: '5-20 minutes as a start' },
      { id: 'jumprope', name: 'Jump Rope', where: 'Home or gym', amount: '3 sets of 1-3 minutes duration' },
      { id: 'dips', name: 'Dips', where: 'Home or gym', amount: '3 sets of 3-10' },
      { id: 'pullups', name: 'Pull-ups', where: 'Home or gym', amount: '3 sets of 3-10' },
      { id: 'squats', name: 'Squats', where: 'Home or gym', amount: '3 sets of 3-10' },
    ] as const,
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
