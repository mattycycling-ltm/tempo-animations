import type { WorkoutType, BurpeeVariant } from '../types';

export interface ExerciseItem {
  name: string;
  workoutType: WorkoutType;
  durationSeconds?: number;
  reps?: number;
  bpm: number;
  cadence?: string;
  burpeeVariant?: BurpeeVariant;
}

export interface WorkoutData {
  id: string;
  title: string;
  duration: number; // in minutes
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  recommendedBpm: number;
  certified: boolean;
  expertId?: string;
  description: string;
  category: 'Full Body' | 'Strength' | 'Cardio' | 'Mobility';
  workoutType: WorkoutType; // Primary figure animation type
  exercises: ExerciseItem[];
}

export interface ExpertData {
  id: string;
  name: string;
  title: string;
  certification: string;
  specialty: string;
  bio: string;
  philosophy: string;
  certifiedWorkoutsCount: number;
  avatarUrl: string;
  certifiedWorkoutIds: string[];
}

export interface EducationalItem {
  id: string;
  title: string;
  category: 'BeatSpeed Basics' | 'Training' | 'Movement' | 'Rhythm';
  description: string;
  readTime: string;
  iconName: string;
  keyTakeaway: string;
}

export interface PodcastItem {
  id: string;
  title: string;
  speaker: string;
  speakerRole: string;
  topic: string;
  duration: string;
  description: string;
  audioUrl?: string;
}

export const WORKOUTS_DATA: WorkoutData[] = [
  {
    id: 'beginner-full-body',
    title: 'Beginner Full Body',
    duration: 20,
    level: 'Beginner',
    recommendedBpm: 90,
    certified: true,
    expertId: 'expert-marcus',
    category: 'Full Body',
    workoutType: 'pushups',
    description: 'A balanced rhythm-guided entry session targeting major upper, core, and leg muscle groups at a comfortable 90 BPM cadence.',
    exercises: [
      { name: 'Warm-up Walking', workoutType: 'walking', durationSeconds: 180, bpm: 84, cadence: '1 step / beat' },
      { name: 'Rhythm Push-ups', workoutType: 'pushups', reps: 10, bpm: 80, cadence: '4 beats / rep' },
      { name: 'Guided Sit-ups', workoutType: 'abs', reps: 12, bpm: 87, cadence: '4 beats / rep' },
      { name: 'Light Dips', workoutType: 'dips', reps: 10, bpm: 75, cadence: '2 beats / rep' },
      { name: 'Steady Jump Rope', workoutType: 'jumprope', durationSeconds: 120, bpm: 100, cadence: '1 jump / beat' },
    ]
  },
  {
    id: 'lower-body-rhythm',
    title: 'Lower Body & Cardio Rhythm',
    duration: 15,
    level: 'Intermediate',
    recommendedBpm: 100,
    certified: true,
    expertId: 'expert-sarah',
    category: 'Cardio',
    workoutType: 'running',
    description: 'Develop cadence endurance and lower body control using high-tempo running and jump rope beat cues.',
    exercises: [
      { name: 'Cadence Walk', workoutType: 'walking', durationSeconds: 120, bpm: 90, cadence: '1 step / beat' },
      { name: 'Paced Jogging', workoutType: 'running', durationSeconds: 300, bpm: 80, cadence: '1 step / beat' },
      { name: 'Rhythm Jump Rope', workoutType: 'jumprope', durationSeconds: 240, bpm: 105, cadence: '1 jump / beat' },
    ]
  },
  {
    id: 'cardio-beat-burn',
    title: 'Cardio Beat & Burpees',
    duration: 25,
    level: 'Intermediate',
    recommendedBpm: 110,
    certified: true,
    expertId: 'expert-sarah',
    category: 'Cardio',
    workoutType: 'burpees',
    description: 'High-energy interval workout driven by steady drum tempos to maximize cardiovascular output while maintaining form.',
    exercises: [
      { name: 'Warm-up Run', workoutType: 'running', durationSeconds: 180, bpm: 78, cadence: '1 step / beat' },
      { name: 'Tempo Burpees (Moderate)', workoutType: 'burpees', reps: 10, bpm: 90, cadence: '8 beats / rep', burpeeVariant: 'MODERATE' },
      { name: 'Quick Jump Rope', workoutType: 'jumprope', durationSeconds: 180, bpm: 106, cadence: '1 jump / beat' },
      { name: 'Tempo Burpees (Full)', workoutType: 'burpees', reps: 8, bpm: 95, cadence: '8 beats / rep', burpeeVariant: 'FULL' },
    ]
  },
  {
    id: 'pushup-power',
    title: 'Push-Up Tempo Power',
    duration: 12,
    level: 'Advanced',
    recommendedBpm: 84,
    certified: true,
    expertId: 'expert-marcus',
    category: 'Strength',
    workoutType: 'pushups',
    description: 'Strict 4-beat cadence push-ups designed to enhance time under tension, joint stability, and upper body explosive power.',
    exercises: [
      { name: 'Dynamic Dips', workoutType: 'dips', reps: 12, bpm: 78, cadence: '2 beats / rep' },
      { name: 'Strict Tempo Push-ups', workoutType: 'pushups', reps: 15, bpm: 84, cadence: '4 beats / rep' },
      { name: 'Core Sit-ups', workoutType: 'abs', reps: 15, bpm: 91, cadence: '4 beats / rep' },
    ]
  },
  {
    id: 'pullup-mastery',
    title: 'Pull-Up & Back Cadence',
    duration: 18,
    level: 'Intermediate',
    recommendedBpm: 88,
    certified: true,
    expertId: 'expert-marcus',
    category: 'Strength',
    workoutType: 'pullups',
    description: 'Master strict vertical pulling with metronome pacing to avoid momentum-assisted reps and maximize lat engagement.',
    exercises: [
      { name: 'Strict Pull-ups', workoutType: 'pullups', reps: 8, bpm: 88, cadence: '4 beats / rep' },
      { name: 'Bodyweight Dips', workoutType: 'dips', reps: 10, bpm: 76, cadence: '2 beats / rep' },
      { name: 'Rhythm Push-ups', workoutType: 'pushups', reps: 12, bpm: 82, cadence: '4 beats / rep' },
    ]
  },
  {
    id: 'abs-core-sync',
    title: 'Core & Abdominal Sync',
    duration: 15,
    level: 'Beginner',
    recommendedBpm: 87,
    certified: true,
    expertId: 'expert-sarah',
    category: 'Full Body',
    workoutType: 'abs',
    description: 'Precision tempo abdominal conditioning ensuring maximum trunk control on every rep without rushing.',
    exercises: [
      { name: 'Rhythm Sit-ups', workoutType: 'abs', reps: 15, bpm: 87, cadence: '4 beats / rep' },
      { name: 'Controlled Push-ups', workoutType: 'pushups', reps: 10, bpm: 76, cadence: '4 beats / rep' },
      { name: 'Fast Sit-ups', workoutType: 'abs', reps: 15, bpm: 95, cadence: '4 beats / rep' },
    ]
  }
];

export const EXPERTS_DATA: ExpertData[] = [
  {
    id: 'expert-marcus',
    name: 'Dr. Marcus Vance',
    title: 'Biomechanics Specialist & ITC Master Instructor',
    certification: 'ITC CERTIFIED MASTER',
    specialty: 'Neuromuscular Pacing & Strength Cadence',
    bio: 'Dr. Vance holds a Ph.D. in Kinesiology and has spent 14 years researching how auditory tempo stimuli improve motor control and muscle recruitment during resistance training.',
    philosophy: 'When you synchronize physical exertion to an auditory beat, your brain reduces movement variability and maximizes force production per repetition.',
    certifiedWorkoutsCount: 14,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    certifiedWorkoutIds: ['beginner-full-body', 'pushup-power', 'pullup-mastery']
  },
  {
    id: 'expert-sarah',
    name: 'Sarah Jenkins, CSCS',
    title: 'High-Performance Endurance Coach',
    certification: 'ITC CERTIFIED',
    specialty: 'Metabolic Conditioning & Cadence Optimization',
    bio: 'Sarah is a Certified Strength and Conditioning Specialist who trains elite track and field athletes using rhythm-matched pacing protocols to optimize oxygen consumption.',
    philosophy: 'Pacing is everything in endurance. The metronome removes guesswork and forces you to stay accountable to a sustainable rhythm.',
    certifiedWorkoutsCount: 9,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    certifiedWorkoutIds: ['lower-body-rhythm', 'cardio-beat-burn', 'abs-core-sync']
  }
];

export interface ProgramWeek {
  week: number;
  focus: string;
  sets: number;
  reps: number;
  bpm: number;
  cadence?: string;
  note?: string;
}

export interface ProgramData {
  id: string;
  title: string;
  movement: WorkoutType;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationWeeks: number;
  description: string;
  expertId?: string;
  weeks: ProgramWeek[];
}

export const PROGRAMS_DATA: ProgramData[] = [
  {
    id: 'prog-pushup',
    title: 'Push-up Progression',
    movement: 'pushups',
    level: 'Beginner',
    durationWeeks: 6,
    description: 'Build upper body strength and endurance over 6 weeks by gradually increasing volume and tempo — all locked to a metronome for perfect reps every time.',
    expertId: 'expert-marcus',
    weeks: [
      { week: 1, focus: 'Foundation',  sets: 3, reps: 8,  bpm: 80, cadence: '4 beats / rep', note: 'Prioritise a full range of motion over speed.' },
      { week: 2, focus: 'Volume',      sets: 3, reps: 10, bpm: 82, cadence: '4 beats / rep', note: 'Add 2 reps — keep the same deliberate tempo.' },
      { week: 3, focus: 'Tempo',       sets: 4, reps: 10, bpm: 85, cadence: '4 beats / rep', note: 'Extra set this week. Focus on a controlled descent.' },
      { week: 4, focus: 'Strength',    sets: 4, reps: 12, bpm: 87, cadence: '4 beats / rep', note: 'If your form breaks, drop the BPM 3 points.' },
      { week: 5, focus: 'Endurance',   sets: 5, reps: 12, bpm: 90, cadence: '4 beats / rep', note: "You're building work capacity — rest 90 s between sets." },
      { week: 6, focus: 'Peak',        sets: 5, reps: 15, bpm: 95, cadence: '4 beats / rep', note: 'Final week. Go for clean reps at a pace that challenges you.' },
    ],
  },
  {
    id: 'prog-pullup',
    title: 'Pull-up Progression',
    movement: 'pullups',
    level: 'Intermediate',
    durationWeeks: 6,
    description: 'Master strict vertical pulling using beat-guided cadence to eliminate kipping and maximise lat engagement over a 6-week build.',
    expertId: 'expert-marcus',
    weeks: [
      { week: 1, focus: 'Foundation',  sets: 3, reps: 4,  bpm: 78, cadence: '4 beats / rep', note: 'Slow and strict — no momentum.' },
      { week: 2, focus: 'Volume',      sets: 3, reps: 5,  bpm: 80, cadence: '4 beats / rep', note: 'One extra rep per set. Own every inch.' },
      { week: 3, focus: 'Tempo',       sets: 4, reps: 5,  bpm: 82, cadence: '4 beats / rep', note: 'Add a set this week and feel the added burn.' },
      { week: 4, focus: 'Strength',    sets: 4, reps: 6,  bpm: 85, cadence: '4 beats / rep', note: 'Up the reps. Chest to bar on every rep.' },
      { week: 5, focus: 'Endurance',   sets: 4, reps: 8,  bpm: 88, cadence: '4 beats / rep', note: 'Two extra reps — this is where it gets real.' },
      { week: 6, focus: 'Peak',        sets: 5, reps: 8,  bpm: 90, cadence: '4 beats / rep', note: 'Peak week. Max sets, strict form, high tempo.' },
    ],
  },
  {
    id: 'prog-abs',
    title: 'Core Strength Program',
    movement: 'abs',
    level: 'Beginner',
    durationWeeks: 4,
    description: 'A 4-week core program that uses metronome-paced sit-ups to build real trunk strength — no rushing, no momentum, just honest reps.',
    expertId: 'expert-sarah',
    weeks: [
      { week: 1, focus: 'Foundation',  sets: 3, reps: 12, bpm: 82, cadence: '4 beats / rep', note: 'Feel each rep from the bottom up. Don\'t use your neck.' },
      { week: 2, focus: 'Volume',      sets: 3, reps: 15, bpm: 85, cadence: '4 beats / rep', note: '3 extra reps per set — maintain the same tempo.' },
      { week: 3, focus: 'Intensity',   sets: 4, reps: 15, bpm: 88, cadence: '4 beats / rep', note: 'Increase both sets and BPM. Rest 60 s between sets.' },
      { week: 4, focus: 'Peak',        sets: 4, reps: 20, bpm: 92, cadence: '4 beats / rep', note: 'Final push — 20 clean reps per set at peak tempo.' },
    ],
  },
  {
    id: 'prog-dips',
    title: 'Dips Power Program',
    movement: 'dips',
    level: 'Intermediate',
    durationWeeks: 4,
    description: 'Build tricep and chest power with 4 weeks of beat-locked dips — the metronome keeps your eccentric phase honest and your joints safe.',
    expertId: 'expert-marcus',
    weeks: [
      { week: 1, focus: 'Foundation',  sets: 3, reps: 8,  bpm: 78, cadence: '2 beats / rep', note: 'Lower to 90°. Don\'t lock out at the top.' },
      { week: 2, focus: 'Volume',      sets: 3, reps: 10, bpm: 80, cadence: '2 beats / rep', note: '2 extra reps. Keep the descent controlled.' },
      { week: 3, focus: 'Strength',    sets: 4, reps: 10, bpm: 83, cadence: '2 beats / rep', note: 'Add a set this week and feel the difference.' },
      { week: 4, focus: 'Peak',        sets: 4, reps: 12, bpm: 87, cadence: '2 beats / rep', note: 'Peak power week. Full range, every rep, no shortcuts.' },
    ],
  },
  {
    id: 'prog-walking',
    title: 'Walking Tempo Program',
    movement: 'walking',
    level: 'Beginner',
    durationWeeks: 4,
    description: 'The easiest way to start beat-driven training. Four weeks of guided walks at a rising BPM — builds your cadence awareness and gets you comfortable with the beat before anything else.',
    expertId: 'expert-sarah',
    weeks: [
      { week: 1, focus: 'Foundation',  sets: 3, reps: 10, bpm: 84,  cadence: '1 step / beat', note: '3 sessions of 10 min each. Easy pace — just lock into the beat.' },
      { week: 2, focus: 'Pace',        sets: 3, reps: 12, bpm: 88,  cadence: '1 step / beat', note: '12 min sessions. The slightly faster BPM will feel natural by day 3.' },
      { week: 3, focus: 'Distance',    sets: 3, reps: 15, bpm: 90,  cadence: '1 step / beat', note: '15 min sessions at a strong walking pace. Keep your arms relaxed.' },
      { week: 4, focus: 'Rhythm',      sets: 3, reps: 20, bpm: 95,  cadence: '1 step / beat', note: '20 min sessions. By now the beat should feel automatic — own it.' },
    ],
  },
  {
    id: 'prog-running',
    title: 'Running Cadence Program',
    movement: 'running',
    level: 'Intermediate',
    durationWeeks: 6,
    description: 'Six weeks of BPM-driven runs that progressively raise your cadence from a comfortable jog to a strong tempo run — the metronome keeps your stride rate honest so your pace never drifts.',
    expertId: 'expert-sarah',
    weeks: [
      { week: 1, focus: 'Base',        sets: 2, reps: 15, bpm: 130, cadence: '1 step / beat', note: '2 runs of 15 min. Settle in — 130 BPM is an easy, relaxed jog.' },
      { week: 2, focus: 'Build',       sets: 2, reps: 20, bpm: 132, cadence: '1 step / beat', note: '20 min runs. A small BPM jump that sharpens your turnover.' },
      { week: 3, focus: 'Tempo',       sets: 3, reps: 20, bpm: 135, cadence: '1 step / beat', note: '3 runs this week. 135 BPM is where form starts to matter more.' },
      { week: 4, focus: 'Endurance',   sets: 3, reps: 25, bpm: 138, cadence: '1 step / beat', note: '25 min sessions. Push through the middle miles — stay on the beat.' },
      { week: 5, focus: 'Speed',       sets: 3, reps: 25, bpm: 140, cadence: '1 step / beat', note: '140 BPM is a solid tempo pace. Keep your breathing steady.' },
      { week: 6, focus: 'Peak',        sets: 3, reps: 30, bpm: 145, cadence: '1 step / beat', note: '30 min peak runs. If you get here, book a coach — there\'s more to unlock.' },
    ],
  },
];

export const EDUCATIONAL_DATA: EducationalItem[] = [
  {
    id: 'what-is-bpm',
    title: 'What Is BPM in Training?',
    category: 'BeatSpeed Basics',
    description: 'BPM stands for Beats Per Minute. In BeatSpeed Training, BPM acts as your mechanical tempo speedometer rather than just background audio pace.',
    readTime: '3 min read',
    iconName: 'timer',
    keyTakeaway: 'A higher BPM means faster cadence; lower BPM increases time under tension.'
  },
  {
    id: 'why-rhythm-matters',
    title: 'Why Rhythm Outperforms Random Pace',
    category: 'Rhythm',
    description: 'Studies show that external auditory rhythms enhance entrainment—the process by which movement patterns naturally sync with sound waves.',
    readTime: '4 min read',
    iconName: 'activity',
    keyTakeaway: 'Entrainment reduces perceived exertion while maintaining high work output.'
  },
  {
    id: 'choosing-your-pace',
    title: 'How to Choose Your Training Pace',
    category: 'Movement',
    description: 'Always start with the recommended baseline BPM. If your technique degrades or you miss beat cues, scale down by 5-10 BPM immediately.',
    readTime: '3 min read',
    iconName: 'sliders',
    keyTakeaway: 'Form always takes priority over speed. Never compromise joints for tempo.'
  },
  {
    id: 'science-of-beatspeed',
    title: 'The Neuroscience of Auditory Cues',
    category: 'Training',
    description: 'Learn how your brain’s motor cortex uses rhythmic audio signals to anticipate effort and optimize motor unit recruitment.',
    readTime: '5 min read',
    iconName: 'brain',
    keyTakeaway: 'Rhythm turns sub-conscious effort into precise movement rhythm.'
  }
];

export const PODCAST_DATA: PodcastItem[] = [
  {
    id: 'ep-01',
    title: 'Ep. 104: Demystifying Tempo & Neuromuscular Control',
    speaker: 'Dr. Marcus Vance',
    speakerRole: 'ITC Master Instructor',
    topic: 'Understanding Tempo',
    duration: '24 min',
    description: 'Dr. Vance breaks down why traditional rep counting fails to account for eccentric time under tension and how audio tempo fixes it.'
  },
  {
    id: 'ep-02',
    title: 'Ep. 108: Finding Your Ideal Cadence for Cardio Burn',
    speaker: 'Sarah Jenkins, CSCS',
    speakerRole: 'Performance Endurance Coach',
    topic: 'Training With Rhythm',
    duration: '18 min',
    description: 'Sarah discusses cadence strategies for running and calisthenics, highlighting how small 5-BPM tweaks dramatically alter heart rate responses.'
  },
  {
    id: 'ep-03',
    title: 'Ep. 112: The Future of Tempo-Driven Music',
    speaker: 'BeatSpeed Engineering Team',
    speakerRole: 'Product & Sound Design',
    topic: 'Building Better Movement',
    duration: '31 min',
    description: 'An inside look at how MyBeatSpeed will bridge real-time workout metronomes directly with your favorite music playlists.'
  }
];
