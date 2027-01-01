export interface ReflectivePrompt {
  id: string;
  tag: string;
  question: string;
  courseNote: string;
}

export const ANALYSIS_ELEMENTS = [
  'Composition',
  'Color palette',
  'Values & light',
  'Line weight',
  'Edges',
  'Shape language',
  'Texture',
  'Storytelling',
  'Rhythm',
  'Negative space',
] as const;

export const REFLECTIVE_PROMPTS: ReflectivePrompt[] = [
  {
    id: 'gap-knowledge',
    tag: 'Analysis · Learning by looking',
    question:
      'Where is there a gap between my knowledge and my application of that knowledge?',
    courseNote:
      'Train your eyes to notice gently — without harsh judgment. Pick 3–5 elements below and write one honest sentence.',
  },
  {
    id: 'avoidance-clue',
    tag: 'Analysis · Creative curiosity',
    question:
      'What do I keep avoiding drawing — and how could I turn it into a 5-minute messy game today?',
    courseNote:
      'Often art block is just perfectionism guarding something you secretly care about drawing well.',
  },
  {
    id: 'copy-vs-steal',
    tag: 'Analysis · Taste & voice',
    question:
      'Pick one artwork you couldn’t scroll past today. What are the 3 choices that made it work?',
    courseNote:
      'Separate the subject from the decisions: lighting, palette, crop, edges, or silence around the focal point.',
  },
  {
    id: 'energy-match',
    tag: 'Playground · Momentum',
    question:
      'If I gave myself permission to make three ugly sketches before lunch, what would they be?',
    courseNote:
      'Momentum beats inspiration. Let your hands warm up before asking for a finished idea.',
  },
  {
    id: 'music-frame',
    tag: 'Playground · Atmosphere',
    question:
      'Pause a music video or film in your head. What colors, lighting, and posture tell the whole story without dialogue?',
    courseNote:
      'Borrow mood from cinema and sound — then reinterpret it with your own hands and tools.',
  },
];

export const SPARK_SUBJECTS = [
  'A self portrait from an unexpected angle',
  'A paused frame from your favourite music video',
  'A face built using only 3 unexpected colours',
  'Your favourite famous painting, reimagined today',
  'Two expressive hands telling a whole story',
  'An animal with an unmistakable mood',
  'A corner of your room you usually ignore',
  'An imaginary café window seen in the rain',
  'A quiet street performer or night-shift worker',
  'Three everyday objects arranged like treasures',
  'A surreal botanical creature half-flower, half-pet',
  'Someone waiting near a glowing doorway at dusk',
] as const;

export const SPARK_MOODS = [
  'in soft blue-hour drizzle',
  'under one warm tungsten lamp',
  'drenched in pastel haze',
  'with stark sunlit shadows',
  'wrapped in quiet fog',
  'like a faded 35mm snapshot',
  'in playful crooked storybook light',
  'framed by generous calm emptiness',
] as const;

export const SPARK_TWISTS = [
  'Limit yourself to 3 colours total',
  'Draw straight in — zero sketching first',
  'Let the background swallow half the edges',
  'Exaggerate one tiny detail until it feels poetic',
  'Keep the first 5 minutes completely un-erased',
  'Switch the setting to your own neighborhood',
  'Use big flat shapes before adding a single line',
  'Finish in 15 minutes and stop while it feels alive',
] as const;

export const SEED_WORD_SUGGESTIONS = [
  'rainy bakery',
  'velvet ribbon',
  'midnight train',
  'sleepy moth',
  'sunlit kitchen',
  'vintage vinyl',
  'pressed flowers',
  'foggy pier',
] as const;

export interface SavedBrainstormItem {
  id: string;
  kind: 'reflection' | 'spark' | 'web';
  title: string;
  body: string;
  elements?: string[];
  createdAt: number;
}
