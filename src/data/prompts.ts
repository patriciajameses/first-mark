import type {
  ArtPrompt,
  ColorPalette,
  Intent,
  LockState,
  RerollSlot,
  TasteProfile,
  TimeEnergy,
  ToolMedium,
  UserPreferences,
  VibeTag,
} from '../types';

export const INTENT_META: Record<
  Intent,
  { label: string; cardLabel: string; subtitle: string; hint: string }
> = {
  practice: {
    label: 'Practice a skill',
    cardLabel: 'Practice drill',
    subtitle: 'Warmups, quick studies, and low-pressure drills',
    hint: 'Stop when the timer ends.',
  },
  piece: {
    label: 'Make a piece',
    cardLabel: 'Project prompt',
    subtitle: 'A cohesive drawing or painting idea with mood and story',
    hint: 'Stop when the timer ends.',
  },
};

export const QUICK_TIMER_MINUTES = [5, 10, 25] as const;

export const DEFAULT_SKILL_TAGS = [
  'hands',
  'lighting',
  'ink',
  'shapes',
  'color',
  'gesture',
  'composition',
  'perspective',
  'value',
  'texture',
  'faces',
  'silhouettes',
] as const;

export const TIME_META: Record<
  TimeEnergy,
  { label: string; shortLabel: string; minutes: number; subtitle: string }
> = {
  '10m': {
    label: '10 mins',
    shortLabel: '10m',
    minutes: 10,
    subtitle: 'Quick warmup',
  },
  '30m': {
    label: '30 mins',
    shortLabel: '30m',
    minutes: 30,
    subtitle: 'One focused study',
  },
  '60m': {
    label: '1+ hour',
    shortLabel: '60m',
    minutes: 60,
    subtitle: 'Room for a finished piece',
  },
};

export const TOOL_META: Record<
  ToolMedium,
  { label: string; shortLabel: string; subtitle: string }
> = {
  pencil: {
    label: 'Pencil & sketchbook',
    shortLabel: 'Pencil',
    subtitle: 'Graphite, mechanical pencil, or charcoal',
  },
  digital: {
    label: 'Digital',
    shortLabel: 'Digital',
    subtitle: 'Tablet, stylus, or any drawing app',
  },
  paint: {
    label: 'Paint / Markers',
    shortLabel: 'Paint',
    subtitle: 'Watercolor, gouache, acrylic, or brush markers',
  },
  nearby: {
    label: "Whatever's nearby",
    shortLabel: 'Nearby',
    subtitle: 'Ballpoint pen, receipt, sticky note, highlighter',
  },
};

export const ALL_VIBES: VibeTag[] = [
  'Cozy',
  'Observational',
  'Moody',
  'Whimsical',
  'Minimal',
  'Dramatic',
  'Loose',
  'Nature',
  'Urban',
  'Atmospheric',
];

export const PALETTES: ColorPalette[] = [
  { name: 'Terracotta Dawn', colors: ['#C86D51', '#E8C39E', '#3A322C'] },
  { name: 'Rainy Slate', colors: ['#4A5D6A', '#9FB1BC', '#E8E4DC'] },
  { name: 'Moss & Ochre', colors: ['#4D634C', '#C9A24B', '#282B24'] },
  { name: 'Persimmon Ink', colors: ['#D1583A', '#1E212B', '#EFE9DE'] },
  { name: 'Lavender Dusk', colors: ['#6B5E7B', '#D9B6A3', '#2B2633'] },
  { name: 'Sea Glass', colors: ['#5B8A8A', '#D6E2DC', '#334247'] },
  { name: 'Raw Umber', colors: ['#8C5A3C', '#D8C7B2', '#26201C'] },
  { name: 'Cobalt Paper', colors: ['#2C4B8E', '#E3C16F', '#F3EFE6'] },
  { name: 'Plum & Cream', colors: ['#6D3B47', '#F2E7D5', '#B98D7C'] },
  { name: 'Quiet Fog', colors: ['#7D8480', '#C9CCC5', '#3B3F3D'] },
  { name: 'Marigold Studio', colors: ['#D68C2E', '#54433A', '#F6EEDD'] },
  { name: 'Cedar & Sky', colors: ['#7E4D3B', '#8EA8B8', '#E9DFD3'] },
  { name: 'Graphite Rose', colors: ['#3D3B3E', '#C99696', '#F4F1ED'] },
  { name: 'Verdigris', colors: ['#4B7C70', '#A87953', '#EDE7DB'] },
  { name: 'Matcha Ink', colors: ['#6E8457', '#DFDACB', '#2D3028'] },
  { name: 'Blue Hour', colors: ['#2E3F5E', '#E4A876', '#D9DEE6'] },
];

interface SubjectEntry {
  text: string;
  vibe: VibeTag;
}

const PRACTICE_SUBJECTS: Record<TimeEnergy, SubjectEntry[]> = {
  '10m': [
    { text: 'Draw 5 messy 2-minute silhouettes focusing only on big shapes', vibe: 'Loose' },
    { text: 'Your nearest mug seen from a dramatic low angle', vibe: 'Observational' },
    { text: 'Five quick gestures of people waiting in line', vibe: 'Loose' },
    { text: 'One crumpled paper napkin drawn only as shadow shapes', vibe: 'Minimal' },
    { text: 'Three relaxed poses of your non-drawing hand', vibe: 'Observational' },
    { text: 'A row of four slightly different house keys', vibe: 'Minimal' },
    { text: 'A sleepy cat curled into three simple egg shapes', vibe: 'Cozy' },
    { text: 'A thumbnail of the view outside your nearest window', vibe: 'Observational' },
    { text: 'One grumpy piece of fruit reacting to being peeled', vibe: 'Whimsical' },
    { text: 'A cluster of overlapping clouds lit from the side', vibe: 'Atmospheric' },
    { text: 'Three quick bird silhouettes mid-turn', vibe: 'Nature' },
    { text: 'A messy corner of your desk reduced to five big blocks', vibe: 'Urban' },
    { text: 'Self portrait drawn without lifting your pen for 90 seconds', vibe: 'Loose' },
    { text: 'Practice drawing hands: 5 quick studies holding everyday objects', vibe: 'Observational' },
    { text: 'Practice drawing animals: 4 loose silhouettes of an animal moving', vibe: 'Nature' },
    { text: 'Draw or paint a face using only 3 colours — stop before it looks polite', vibe: 'Minimal' },
    { text: 'Two intersecting shadows across a blank wall', vibe: 'Dramatic' },
  ],
  '30m': [
    { text: 'Three bruised pears resting on a folded cloth napkin', vibe: 'Observational' },
    { text: 'A person tying their shoelace on a quiet curb', vibe: 'Urban' },
    { text: 'A glass bottle catching harsh afternoon window light', vibe: 'Dramatic' },
    { text: 'A single leafy houseplant focusing on overlapping depth', vibe: 'Nature' },
    { text: 'A stray cat stretched diagonally across a warm car hood', vibe: 'Cozy' },
    { text: 'Two expressive hands cradling a chipped ceramic bowl', vibe: 'Observational' },
    { text: 'A sun-bleached wooden chair casting a crisp ladder shadow', vibe: 'Minimal' },
    { text: 'A concrete stairwell opening up into soft skylight fog', vibe: 'Atmospheric' },
    { text: 'Four quick costume silhouettes for a tired courier', vibe: 'Whimsical' },
    { text: 'A stormy horizon studied purely as three tonal bands', vibe: 'Moody' },
    { text: 'A pair of well-worn sneakers parked beside an umbrella', vibe: 'Loose' },
    { text: 'Self portrait from a mirror in 3 flat tonal shapes', vibe: 'Minimal' },
    { text: 'Practice drawing hands gesturing mid-sentence in a café', vibe: 'Observational' },
    { text: 'Practice drawing animals with big personalities — grumpy frog, sleepy crow, proud stray cat', vibe: 'Whimsical' },
    { text: 'Recreate your favourite famous painting as 3 quick shape thumbnails', vibe: 'Minimal' },
    { text: 'A heron standing completely still in tall riverside reeds', vibe: 'Nature' },
  ],
  '60m': [
    { text: 'An unmade morning bed with sunlight pooling across rumpled sheets', vibe: 'Cozy' },
    { text: 'A corner storefront at dusk focusing on warm-versus-cool values', vibe: 'Moody' },
    { text: 'A full portrait study lit by one strong desk lamp off to the side', vibe: 'Dramatic' },
    { text: 'A cluttered tabletop still life: kettle, lemons, open notebook, and glasses', vibe: 'Observational' },
    { text: 'Three master-study thumbnails breaking down a favorite landscape’s shapes', vibe: 'Minimal' },
    { text: 'A winding cobblestone alley focusing strictly on one-point perspective', vibe: 'Urban' },
    { text: 'A weathered tree trunk and root system tangled in mossy stones', vibe: 'Nature' },
    { text: 'A draped linen jacket hanging on a chair back to study fabric folds', vibe: 'Observational' },
    { text: 'A rainy reflection study of neon signs shimmering on dark pavement', vibe: 'Atmospheric' },
    { text: 'Self portrait lit dramatically by your phone screen in a dim room', vibe: 'Moody' },
    { text: 'Practice drawing hands framing your face in soft mirror light', vibe: 'Observational' },
    { text: 'Recreate your favourite famous painting — swap the setting to your own neighborhood', vibe: 'Whimsical' },
    { text: 'A character turnaround exploring relaxed shoulders and natural weight', vibe: 'Loose' },
  ],
};

const PIECE_SUBJECTS: Record<TimeEnergy, SubjectEntry[]> = {
  '10m': [
    { text: 'A tiny rooftop shack squeezed between two leaning skyscrapers', vibe: 'Whimsical' },
    { text: 'A frog taking shelter under a dandelion umbrella in a drizzle', vibe: 'Whimsical' },
    { text: 'A sleepy lighthouse glowing against thick slate fog', vibe: 'Moody' },
    { text: 'A warm teacup steaming inside a quiet rainy window frame', vibe: 'Cozy' },
    { text: 'A lone cyclist pausing beneath one buzzing streetlight', vibe: 'Urban' },
    { text: 'A crescent moon tangled gently in bare winter branches', vibe: 'Minimal' },
    { text: 'A fox curled tight inside a mossy hollow root', vibe: 'Nature' },
    { text: 'A paper boat drifting across a dark puddle reflecting dusk', vibe: 'Atmospheric' },
    { text: 'A dramatic silhouette standing at the edge of an open doorway', vibe: 'Dramatic' },
    { text: 'A quick self portrait wearing a silly hat or oversized scarf', vibe: 'Whimsical' },
    { text: 'Draw a face using only 3 colours — zero safe skin-tone picks', vibe: 'Loose' },
    { text: 'A tiny scene paused from your favourite music video', vibe: 'Moody' },
    { text: 'A chaotic bouquet of wildflowers spilling out of a jam jar', vibe: 'Loose' },
  ],
  '30m': [
    { text: 'A cramped midnight ramen stall in heavy rain', vibe: 'Moody' },
    { text: 'A corner bakery window seen through light rain at blue hour', vibe: 'Cozy' },
    { text: 'A florist wrapping unruly eucalyptus in crinkled brown paper', vibe: 'Observational' },
    { text: 'A small wooden pier vanishing softly into still morning fog', vibe: 'Atmospheric' },
    { text: 'A street musician tuning an instrument on wet stone steps', vibe: 'Urban' },
    { text: 'A drowsy owl blinking in late-afternoon cedar branches', vibe: 'Nature' },
    { text: 'A reading corner piled with books, knitted socks, and weak sunlight', vibe: 'Cozy' },
    { text: 'A lone vending machine humming brightly in a silent midnight alley', vibe: 'Moody' },
    { text: 'A tiny snail climbing a tall mushroom tower like a mountaineer', vibe: 'Whimsical' },
    { text: 'A clean geometric courtyard divided starkly between glare and deep shade', vibe: 'Minimal' },
    { text: 'Draw a scene from a music video paused on your favourite frame', vibe: 'Atmospheric' },
    { text: 'Paint or draw a face using only 3 colours: cobalt, peach, and cream', vibe: 'Minimal' },
    { text: 'A self portrait caught half-turning beside a sunlit window', vibe: 'Observational' },
    { text: 'A tiny animal parade crossing a mossy wooden footbridge', vibe: 'Whimsical' },
    { text: 'A raven eyeing a shiny brass button on a weathered park bench', vibe: 'Dramatic' },
  ],
  '60m': [
    { text: 'An overgrown glasshouse at dusk where wild ferns broke the roof and one lantern glows', vibe: 'Atmospheric' },
    { text: 'A late-night laundromat watcher bathed in cool fluorescent hum and warm street traffic', vibe: 'Moody' },
    { text: 'A tiny cliffside library built into dark coastal slate above white sea spray', vibe: 'Dramatic' },
    { text: 'A sleepy night-shift baker opening the door to let cool blue dawn spill across warm bread', vibe: 'Cozy' },
    { text: 'An aging watchmaker closing up shop silhouetted against softly glowing pocket dials', vibe: 'Urban' },
    { text: 'A midnight fox pausing beneath a streetlamp during the year’s first quiet snowfall', vibe: 'Nature' },
    { text: 'Two koi gliding beneath drifting camellia petals inside a mossy stone garden basin', vibe: 'Minimal' },
    { text: 'An artist’s table after midnight: half-drunk tea, brass compass, sketchbook, and moths near a lamp', vibe: 'Observational' },
    { text: 'A floating post office tucked inside a sleepy willow tree canopy', vibe: 'Whimsical' },
    { text: 'Recreate your favourite famous painting using your own 3-colour palette & modern twist', vibe: 'Dramatic' },
    { text: 'A dreamlike music video hallway drenched in colored spotlight and drifting smoke', vibe: 'Atmospheric' },
    { text: 'A full expressive self portrait surrounded by objects that feel like you today', vibe: 'Cozy' },
    { text: 'A small ferry waiting at a foggy mountain pier just touching mirror-still water', vibe: 'Atmospheric' },
  ],
};

const STYLES_BY_VIBE: Record<VibeTag, string[]> = {
  Cozy: [
    'Soft storybook warmth with gentle rounded shapes',
    'Warm tungsten stillness and buttery soft edges',
    'Nostalgic Sunday sketchbook charm',
  ],
  Observational: [
    'Candid 35mm documentary framing, unposed and honest',
    'Crisp overcast daylight with faithful shadow shapes',
    'Quiet still-life realism — loose around the edges',
  ],
  Moody: [
    'Chunky ink outlines + only 2 colors',
    'Blue-hour melancholy with deep shadow masses',
    'Rain-washed noir hush and one glowing accent',
    'Subdued muted tones with heavy, quiet atmosphere',
  ],
  Whimsical: [
    'Playful crooked geometry and slightly exaggerated scale',
    'Wry editorial illustration with bouncy silhouettes',
    'Lighthearted hand-inked charm, imperfect on purpose',
  ],
  Minimal: [
    'Chunky ink outlines + only 2 colors',
    'Bold flat graphic shapes with generous negative space',
    'Spare Japanese-woodblock simplicity and calm balance',
    'Reduced to essential curves — zero clutter',
  ],
  Dramatic: [
    'Stark chiaroscuro contrast and razor-sharp cast shadows',
    'Heroic low-angle perspective with high tension',
    'One intense spotlight carving out darkness',
  ],
  Loose: [
    'Confident gestural energy — keep visible construction lines',
    'Expressive dry-brush movement, stop before it feels neat',
    'Fast impressionist dabs instead of careful outlines',
  ],
  Nature: [
    'Botanical notebook delicacy with layered organic textures',
    'Sun-dappled forest calm and soft atmospheric depth',
    'Wind-swept pastoral lightness and flowing rhythm',
  ],
  Urban: [
    'Gritty travel-sketchbook ink and lively tilted angles',
    'Quiet architectural symmetry with lived-in imperfections',
    'Mid-century poster warmth on weathered street corners',
  ],
  Atmospheric: [
    'Luminous mist where distant shapes dissolve into paper',
    'Soft backlit haze with glowing translucent edges',
    'Dreamy memory-like softness around one crisp anchor',
  ],
};

const CONSTRAINTS_BY_TOOL: Record<ToolMedium, string[]> = {
  pencil: [
    'No erasing for the first 5 minutes',
    'Use only straight lines',
    'Use only 3 values: paper white, mid-grey, and dark graphite',
    'Start with light gestural shapes — no dark outlines yet',
    'Keep the pencil on the page for your first 60 seconds',
    'Shade all shadows in one consistent diagonal hatch direction',
    'Leave 40% of the sketchbook page completely untouched',
  ],
  digital: [
    'No erasing for the first 5 minutes',
    'Use only straight lines',
    'Work on a single layer only — no undo button for 5 minutes',
    'Use only 2 colors plus white or dark charcoal',
    'Stick to one hard-edged brush at a slightly chunky size',
    'Block the entire scene with the lasso tool before adding detail',
    'Stay zoomed out at 50% until the shapes read clearly',
  ],
  paint: [
    'No erasing for the first 5 minutes',
    'Use only 2 colors — mix everything between them',
    'No sketching first; jump straight in with the biggest brush',
    'Leave raw paper or canvas peeking through as your brightest highlights',
    'Put down 10 bold strokes, then step back before deciding the next',
    'Let one wet edge bleed freely without trying to fix it',
    'Limit yourself to 3 distinct washes from light to dark',
  ],
  nearby: [
    'No erasing for the first 5 minutes',
    'Use only straight lines',
    'Draw directly in pen — every "mistake" becomes texture',
    'Fill one tiny thumbnail no bigger than your palm',
    'Use only 15–20 deliberate lines total',
    'Draw only the shadows and empty spaces, never the outline',
    'Use your non-dominant hand for the initial contour',
  ],
};

function getTimeAwareConstraints(time: TimeEnergy, tool: ToolMedium): string[] {
  const base = CONSTRAINTS_BY_TOOL[tool];
  const mins = TIME_META[time].minutes;
  if (time === '10m') {
    return [
      `${mins}-minute timer — no erasing`,
      ...base.filter((c) => !c.startsWith('10-minute')),
    ];
  }
  if (time === '30m') {
    return [
      `Spend the first 5 mins on a tiny rough thumbnail`,
      ...base.filter((c) => !c.startsWith('10-minute')),
    ];
  }
  return [
    `Reserve your brightest or boldest accent for the last 10 mins`,
    ...base.filter((c) => !c.startsWith('10-minute')),
  ];
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function pickRandom<T>(items: T[], exclude?: T): T {
  if (items.length <= 1) return items[0];
  const filtered = exclude !== undefined ? items.filter((item) => item !== exclude) : items;
  const pool = filtered.length > 0 ? filtered : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Weighted pick favoring vibes the artist has saved/liked and avoiding skipped vibes */
function pickSubject(
  prefs: UserPreferences,
  taste: TasteProfile,
  excludeText?: string,
  recentSentences?: string[]
): SubjectEntry {
  const source =
    prefs.intent === 'practice'
      ? PRACTICE_SUBJECTS[prefs.time]
      : PIECE_SUBJECTS[prefs.time];

  const nonSkipped = source.filter(
    (entry) =>
      !taste.skippedVibes.includes(entry.vibe) &&
      !taste.skippedPrompts.includes(entry.text)
  );
  const pool = nonSkipped.length > 0 ? nonSkipped : source;

  const fresh = pool.filter(
    (entry) =>
      entry.text !== excludeText &&
      !(recentSentences ?? []).some((s) => s.includes(entry.text))
  );
  const candidates = fresh.length > 0 ? fresh : pool.filter((e) => e.text !== excludeText);
  const finalPool = candidates.length > 0 ? candidates : pool;

  const weighted: SubjectEntry[] = [];
  for (const entry of finalPool) {
    const affinity = taste.likedVibes[entry.vibe] ?? 0;
    const weight = 1 + Math.min(3, affinity);
    for (let i = 0; i < weight; i++) weighted.push(entry);
  }
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export function composeSentence(subject: string, style: string, intent: Intent): string {
  const cleanSubject = subject.trim().replace(/\.$/, '');
  const cleanStyle = style.trim().replace(/\.$/, '');
  const lowerStyle = cleanStyle.charAt(0).toLowerCase() + cleanStyle.slice(1);
  if (intent === 'practice') {
    return `${cleanSubject}, ${lowerStyle}.`;
  }
  return `${cleanSubject}, in ${lowerStyle}.`;
}

export function createInitialTasteProfile(): TasteProfile {
  return {
    likedVibes: {},
    likedStyles: {},
    skippedVibes: [],
    skippedStyles: [],
    skippedPrompts: [],
    likedCount: 0,
    skippedCount: 0,
  };
}

function pickStyle(
  vibe: VibeTag,
  taste: TasteProfile,
  exclude?: string
): string {
  const raw = STYLES_BY_VIBE[vibe] ?? STYLES_BY_VIBE.Observational;
  const nonSkipped = raw.filter((s) => !taste.skippedStyles.includes(s));
  const pool = nonSkipped.length > 0 ? nonSkipped : raw;
  const filtered = exclude !== undefined ? pool.filter((s) => s !== exclude) : pool;
  const finalPool = filtered.length > 0 ? filtered : pool;

  const weighted: string[] = [];
  for (const s of finalPool) {
    const boost = Math.min(3, taste.likedStyles[s] ?? 0);
    for (let i = 0; i < 1 + boost; i++) weighted.push(s);
  }
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export function generatePrompt(options: {
  prefs: UserPreferences;
  taste: TasteProfile;
  current?: ArtPrompt | null;
  locks?: LockState;
  recentSentences?: string[];
}): ArtPrompt {
  const {
    prefs,
    taste,
    current,
    locks = { subject: false, style: false, constraint: false, palette: false },
    recentSentences = [],
  } = options;

  let subject = current?.subject ?? '';
  let vibe: VibeTag = current?.vibe ?? 'Observational';

  if (!(locks.subject && current)) {
    const picked = pickSubject(prefs, taste, current?.subject, recentSentences);
    subject = picked.text;
    vibe = picked.vibe;
  }

  const style =
    locks.style && current ? current.style : pickStyle(vibe, taste, current?.style);

  const constraintPool = getTimeAwareConstraints(prefs.time, prefs.tool);
  const constraint =
    locks.constraint && current
      ? current.constraint
      : pickRandom(constraintPool, current?.constraint);

  const palette =
    locks.palette && current ? current.palette : pickRandom(PALETTES, current?.palette);

  return {
    id: makeId(),
    sentence: composeSentence(subject, style, prefs.intent),
    intent: prefs.intent,
    time: prefs.time,
    tool: prefs.tool,
    subject,
    style,
    constraint,
    vibe,
    palette,
  };
}

/** Smart Reroll: swap ONLY the requested slot while keeping everything else untouched */
export function rerollPromptSlot(
  current: ArtPrompt,
  slot: RerollSlot,
  prefs: UserPreferences,
  taste: TasteProfile
): ArtPrompt {
  let subject = current.subject;
  let style = current.style;
  let constraint = current.constraint;
  let palette = current.palette;
  let vibe = current.vibe;

  if (slot === 'subject') {
    const picked = pickSubject(prefs, taste, current.subject);
    subject = picked.text;
    vibe = picked.vibe;
  } else if (slot === 'style') {
    // Let the artist explore styles across non-skipped vibes too!
    const allAllowedVibes = ALL_VIBES.filter((v) => !taste.skippedVibes.includes(v));
    const vibePool = allAllowedVibes.length > 0 ? allAllowedVibes : ALL_VIBES;
    const targetVibe = pickRandom(
      vibePool.includes(current.vibe) ? [current.vibe, ...vibePool] : vibePool
    );
    style = pickStyle(targetVibe, taste, current.style);
    vibe = targetVibe;
  } else if (slot === 'constraint') {
    const pool = getTimeAwareConstraints(prefs.time, prefs.tool);
    constraint = pickRandom(pool, current.constraint);
  } else if (slot === 'palette') {
    palette = pickRandom(PALETTES, current.palette);
  }

  return {
    ...current,
    id: makeId(),
    subject,
    style,
    constraint,
    palette,
    vibe,
    sentence: composeSentence(subject, style, prefs.intent),
  };
}
