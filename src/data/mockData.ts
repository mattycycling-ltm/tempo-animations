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
