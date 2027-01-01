import type { ToolMedium, VibeTag } from '../types';

export interface CuratedBook {
  title: string;
  author: string;
  category: 'Foundations' | 'Color & light' | 'Composition' | 'Ink & mindset';
  bestFor: string;
  why: string;
}

export interface StructuredExercise {
  id: string;
  title: string;
  minutes: 5 | 10 | 25;
  level: 'Warm-up' | 'Foundations' | 'Study';
  focus: string;
  steps: string[];
  promptText: string;
  vibe: VibeTag;
}

export interface VideoTutorial {
  creator: string;
  series: string;
  bestFor: string;
  startHere: string;
  searchQuery: string;
}

export interface DirectoryArtist {
  name: string;
  period: 'historical' | 'current';
  eraOrLocation: string;
  medium: string;
  studyFor: string;
  vibe: VibeTag;
}

export interface SupplyKit {
  tool: ToolMedium;
  title: string;
  startWith: string[];
  upgradeLater: string[];
  note: string;
}

export interface CareerSection {
  id: string;
  title: string;
  summary: string;
  steps: Array<{ id: string; text: string }>;
}

export const BOOK_SHELF: CuratedBook[] = [
  {
    title: 'Keys to Drawing',
    author: 'Bert Dodson',
    category: 'Foundations',
    bestFor: 'Anyone feeling rusty or stiff',
    why: 'Hands-on everyday exercises for seeing angles, edges, negative space, and trusting your hand.',
  },
  {
    title: 'The Natural Way to Draw',
    author: 'Kimon Nicolaides',
    category: 'Foundations',
    bestFor: 'Gesture & observational confidence',
    why: 'Famous blind-contour and quick gesture drills designed to break perfectionism fast.',
  },
  {
    title: 'Figure Drawing: Design and Invention',
    author: 'Michael Hampton',
    category: 'Foundations',
    bestFor: 'Human form & simple 3D volumes',
    why: 'Translates intimidating anatomy into clear, repeatable boxes, cylinders, and rhythmic gesture.',
  },
  {
    title: 'Color and Light',
    author: 'James Gurney',
    category: 'Color & light',
    bestFor: 'Making scenes glow believably',
    why: 'Clear visual breakdowns of warm lamps, overcast days, bounce light, and atmospheric depth.',
  },
  {
    title: 'Interaction of Color',
    author: 'Josef Albers',
    category: 'Color & light',
    bestFor: 'Seeing color relationships',
    why: 'Demonstrates how the exact same color shifts dramatically depending on what sits beside it.',
  },
  {
    title: 'Framed Ink',
    author: 'Marcos Mateu-Mestre',
    category: 'Composition',
    bestFor: 'Visual storytelling & mood',
    why: 'A crisp masterclass in grouping shadows, dramatic angles, and guiding the viewer’s eye.',
  },
  {
    title: 'Picture This: How Pictures Work',
    author: 'Molly Bang',
    category: 'Composition',
    bestFor: 'Instant composition intuition',
    why: 'Explains how simple shapes, contrast, and empty space trigger emotion in under an hour.',
  },
  {
    title: 'The Urban Sketching Handbook: Understanding Perspective',
    author: 'Stephanie Bower',
    category: 'Composition',
    bestFor: 'Streets, rooms & buildings',
    why: 'Turns scary perspective lines into simple, calm eye-level checks you can use anywhere.',
  },
  {
    title: 'Rendering in Pen and Ink',
    author: 'Arthur L. Guptill',
    category: 'Ink & mindset',
    bestFor: 'Classic hatching & texture control',
    why: 'The enduring reference manual on building tone, foliage, stone, and confidence in permanent ink.',
  },
  {
    title: 'Urban Watercolor Sketching',
    author: 'Felix Scheinberger',
    category: 'Ink & mindset',
    bestFor: 'Loose line-and-wash freedom',
    why: 'Encourages fearless brush-pen lines, lively color splashes, and letting go of neatness.',
  },
  {
    title: 'Color First, Ink Later',
    author: 'Mike Daikubara',
    category: 'Ink & mindset',
    bestFor: 'Relaxing stiff ink lines',
    why: 'Paint playful color blobs first so your pen lines stay loose, selective, and expressive.',
  },
  {
    title: 'Everyday Matters',
    author: 'Danny Gregory',
    category: 'Ink & mindset',
    bestFor: 'Beating art block & building habit',
    why: 'A warm reminder that ordinary coffee cups and quiet moments make the best sketchbook pages.',
  },
  {
    title: 'The Joy of Botanical Drawing',
    author: 'Wendy Hollender',
    category: 'Foundations',
    bestFor: 'Plants, leaves & natural forms',
    why: 'Breaks intimidating organic subjects into gentle, approachable steps and clear value forms.',
  },
  {
    title: 'Steal Like an Artist',
    author: 'Austin Kleon',
    category: 'Ink & mindset',
    bestFor: 'Creative momentum & sharing work',
    why: 'Short, energizing permission to learn openly from heroes and share messy progress.',
  },
];

export const STRUCTURED_EXERCISES: StructuredExercise[] = [
  {
    id: 'ex-blind-contour',
    title: 'Blind contour warm-up',
    minutes: 5,
    level: 'Warm-up',
    focus: 'Hand-eye observation',
    steps: [
      'Pick your non-drawing hand or a crumpled napkin nearby.',
      'Look only at the object — do not peek at your page.',
      'Move your pen slowly at the exact speed your eyes trace edges.',
    ],
    promptText: 'Two slow blind-contour drawings of your non-drawing hand without peeking at the page',
    vibe: 'Loose',
  },
  {
    id: 'ex-5-silhouettes',
    title: '5 messy 2-minute silhouettes',
    minutes: 10,
    level: 'Warm-up',
    focus: 'Big readable shapes',
    steps: [
      'Draw 5 tiny side-by-side thumbnails in one row.',
      'Block only the outer filled shape — zero inner details allowed.',
      'Check if each silhouette reads clearly from arm’s length.',
    ],
    promptText: 'Draw 5 messy 2-minute silhouettes focusing only on big shapes',
    vibe: 'Loose',
  },
  {
    id: 'ex-3-value-study',
    title: 'Three-value thumbnail',
    minutes: 10,
    level: 'Foundations',
    focus: 'Light vs. shadow grouping',
    steps: [
      'Squint at your subject until details melt into light and dark pools.',
      'Use only 3 tones: paper white, mid grey, and solid dark.',
      'Keep dark shadow shapes connected instead of outlining single items.',
    ],
    promptText: 'Reduce a room corner or window view into strictly 3 value shapes: white, mid, and dark',
    vibe: 'Moody',
  },
  {
    id: 'ex-negative-space',
    title: 'Negative space reversal',
    minutes: 10,
    level: 'Foundations',
    focus: 'Accurate proportions',
    steps: [
      'Place a chair, scissors, or plant against a plain wall.',
      'Draw only the empty air shapes trapped between legs, blades, or leaves.',
      'Notice how accurate the object looks once the gaps are filled.',
    ],
    promptText: 'Draw only the empty air shapes around a chair, bicycle, or leafy stem',
    vibe: 'Observational',
  },
  {
    id: 'ex-color-first',
    title: 'Color first, ink later',
    minutes: 10,
    level: 'Study',
    focus: 'Looser sketching & confidence',
    steps: [
      'Drop 3–4 loose blobs of color or highlighter where big shapes sit.',
      'Let edges stay slightly uneven or overlap lightly.',
      'Wait 30 seconds, then sketch selective ink lines right on top.',
    ],
    promptText: 'Drop loose color blocks for a storefront or mug first, then add selective ink lines on top',
    vibe: 'Urban',
  },
  {
    id: 'ex-3-layer-depth',
    title: 'Atmospheric depth ladder',
    minutes: 25,
    level: 'Study',
    focus: 'Depth & aerial perspective',
    steps: [
      'Divide your frame into foreground, midground, and distant background.',
      'Make the closest layer darkest and sharpest with crisp detail.',
      'Soften each layer further back: lighter, cooler, and less contrast.',
    ],
    promptText: 'Paint or shade 3 overlapping hills or rooftops getting lighter, cooler, and softer with distance',
    vibe: 'Atmospheric',
  },
  {
    id: 'ex-single-spotlight',
    title: 'Dramatic side-light study',
    minutes: 25,
    level: 'Study',
    focus: 'Form & lighting drama',
    steps: [
      'Set one mug, fruit, or hand beside a single strong lamp or window.',
      'Map the core shadow boundary before adding any small surface details.',
      'Let the shadow side fade softly into the background tone.',
    ],
    promptText: 'Study one simple object under one extreme side lamp, exaggerating its cast shadow',
    vibe: 'Dramatic',
  },
  {
    id: 'ex-shape-exaggeration',
    title: 'Proportion push trio',
    minutes: 10,
    level: 'Warm-up',
    focus: 'Style & personality',
    steps: [
      'Draw one everyday object faithfully in the center.',
      'Beside it, draw it stretched tall and skinny with tilted angles.',
      'On the other side, draw it squished wide, rounded, and heavy.',
    ],
    promptText: 'Draw one everyday object three ways: faithful, tall and leaning, then wide and chunky',
    vibe: 'Whimsical',
  },
];

export const VIDEO_TUTORIALS: VideoTutorial[] = [
  {
    creator: 'Proko',
    series: 'Human Anatomy & Drawing Basics',
    bestFor: 'Figure drawing, portraits, and 3D construction',
    startHere: 'Drawing Basics & Head Construction playlists',
    searchQuery: 'Proko drawing basics head construction playlist',
  },
  {
    creator: 'Marco Bucci',
    series: '10 Minutes to Better Painting',
    bestFor: 'Color theory, light behavior, edges, and brushwork',
    startHere: 'Understanding Color & Good Shapes episodes',
    searchQuery: 'Marco Bucci 10 minutes to better painting',
  },
  {
    creator: 'Alphonso Dunn',
    series: 'Pen & Ink Drawing Foundations',
    bestFor: 'Cross-hatching, line weight, textures, and urban/nature ink',
    startHere: 'How to shade with pen and ink for beginners',
    searchQuery: 'Alphonso Dunn pen and ink shading beginners',
  },
  {
    creator: 'James Gurney',
    series: 'Plein Air & Gouache Demos',
    bestFor: 'Real-world light, gouache/watercolor control, imaginative scenes',
    startHere: 'Real-time gouache sketching & atmospheric perspective videos',
    searchQuery: 'James Gurney gouache sketchbook demo',
  },
  {
    creator: 'Sinix Design',
    series: 'Design Theory & Anatomy Quick Tips',
    bestFor: 'Big vs. small shapes, digital painting, and expressive design',
    startHere: 'Shape Design & Anatomy Quick Tips playlists',
    searchQuery: 'Sinix Design anatomy quick tips shape design',
  },
  {
    creator: 'Drawabox (Uncomfortable)',
    series: 'Structural Perspective & Line Confidence',
    bestFor: 'Confident ghosted lines, rotating boxes, and spatial thinking',
    startHere: 'Lesson 0 & Lesson 1 line confidence drills',
    searchQuery: 'Drawabox lesson 1 lines ghosting',
  },
];

export const CURATED_ARTISTS: DirectoryArtist[] = [
  // Historical
  {
    name: 'Giorgio Morandi',
    period: 'historical',
    eraOrLocation: '1890–1964 · Italy',
    medium: 'Oil & etching',
    studyFor: 'How ordinary bottles feel monumental through quiet spacing and soft muted greys.',
    vibe: 'Observational',
  },
  {
    name: 'Tove Jansson',
    period: 'historical',
    eraOrLocation: '1914–2001 · Finland',
    medium: 'Ink & illustration',
    studyFor: 'Dense cross-hatched darkness wrapping tiny glowing rooms in unforgettable warmth.',
    vibe: 'Cozy',
  },
  {
    name: 'Beatrix Potter',
    period: 'historical',
    eraOrLocation: '1866–1943 · England',
    medium: 'Watercolor & graphite',
    studyFor: 'Quiet observation of mushrooms, moss, tiny teapots, and gentle desaturated greens.',
    vibe: 'Nature',
  },
  {
    name: 'Henri Matisse',
    period: 'historical',
    eraOrLocation: '1869–1954 · France',
    medium: 'Gouache cutouts & oil',
    studyFor: 'Joyful simplified silhouettes that pulse with life using zero shading or outlines.',
    vibe: 'Minimal',
  },
  {
    name: 'Caravaggio',
    period: 'historical',
    eraOrLocation: '1571–1610 · Italy',
    medium: 'Oil painting',
    studyFor: 'Extreme chiaroscuro: grouping deep shadow so one beam of light carries the drama.',
    vibe: 'Dramatic',
  },
  {
    name: 'Katsushika Hokusai',
    period: 'historical',
    eraOrLocation: '1760–1849 · Japan',
    medium: 'Woodblock & ink',
    studyFor: 'Living curved rhythm in water, clouds, and twisting branches built from crisp contours.',
    vibe: 'Nature',
  },
  {
    name: 'J.M.W. Turner',
    period: 'historical',
    eraOrLocation: '1775–1851 · England',
    medium: 'Oil & watercolor',
    studyFor: 'Letting hard edges dissolve completely into luminous mist, rain, and glowing air.',
    vibe: 'Atmospheric',
  },
  {
    name: 'Mary Blair',
    period: 'historical',
    eraOrLocation: '1911–1978 · USA',
    medium: 'Gouache & concept art',
    studyFor: 'Playful geometric harmony pairing bold flat warms directly beside cool purples.',
    vibe: 'Cozy',
  },
  {
    name: 'Egon Schiele',
    period: 'historical',
    eraOrLocation: '1890–1918 · Austria',
    medium: 'Contour ink & gouache',
    studyFor: 'Fearless, raw linework that captures energy by leaving awkward edges untouched.',
    vibe: 'Loose',
  },

  // Current / Contemporary
  {
    name: 'Carson Ellis',
    period: 'current',
    eraOrLocation: 'Contemporary · USA',
    medium: 'Gouache & ink',
    studyFor: 'Charming imperfect proportions, hand-painted fabric patterns, and storybook humor.',
    vibe: 'Whimsical',
  },
  {
    name: 'Malika Favre',
    period: 'current',
    eraOrLocation: 'Contemporary · France / Spain',
    medium: 'Vector & editorial art',
    studyFor: 'Razor-sharp negative space where two flat colors suggest complete 3D light.',
    vibe: 'Minimal',
  },
  {
    name: 'James Gurney',
    period: 'current',
    eraOrLocation: 'Contemporary · USA',
    medium: 'Gouache, oil & watercolor',
    studyFor: 'Turning everyday outdoor light and invented worlds into honest, luminous studies.',
    vibe: 'Observational',
  },
  {
    name: 'Felix Scheinberger',
    period: 'current',
    eraOrLocation: 'Contemporary · Germany',
    medium: 'Brush pen & watercolor',
    studyFor: 'Energetic loose ink paired with uninhibited, joyful color splashes.',
    vibe: 'Loose',
  },
  {
    name: 'Mike Daikubara',
    period: 'current',
    eraOrLocation: 'Contemporary · USA',
    medium: 'Watercolor, markers & ink',
    studyFor: 'Dropping bold marker/wash shapes first so urban ink lines stay lively and relaxed.',
    vibe: 'Urban',
  },
  {
    name: 'Oliver Jeffers',
    period: 'current',
    eraOrLocation: 'Contemporary · Northern Ireland / USA',
    medium: 'Mixed media & ink',
    studyFor: 'Disarmingly simple figures carrying warm wit, quiet emptiness, and emotional punch.',
    vibe: 'Whimsical',
  },
  {
    name: 'Gabriel Campanario',
    period: 'current',
    eraOrLocation: 'Contemporary · Spain / USA',
    medium: 'Fountain pen & watercolor',
    studyFor: 'Distilling noisy city streets into quick, readable architectural ink sketches.',
    vibe: 'Urban',
  },
  {
    name: 'Alberto Mielgo',
    period: 'current',
    eraOrLocation: 'Contemporary · Spain / USA',
    medium: 'Digital painting & film',
    studyFor: 'Bold abstract shadow masses and electric rainy reflections that read instantly.',
    vibe: 'Moody',
  },
  {
    name: 'Kazuo Oga',
    period: 'current',
    eraOrLocation: 'Contemporary · Japan',
    medium: 'Poster color & gouache',
    studyFor: 'Hushed atmospheric air between mossy tree trunks, wet roofs, and sunlit clouds.',
    vibe: 'Atmospheric',
  },
];

export const SUPPLY_KITS: SupplyKit[] = [
  {
    tool: 'pencil',
    title: 'Pencil & sketchbook',
    startWith: [
      'One 2B wooden pencil (sharpen slightly dull for soft shapes)',
      'Any unlined A5 or pocket sketchbook (80–120 gsm)',
      'A kneaded eraser for lifting soft highlights',
    ],
    upgradeLater: [
      '4B–6B graphite stick for deep quick shadow blocks',
      'Small blending stump or folded cotton tissue',
      'Toned grey/tan sketchbook + white charcoal pencil',
    ],
    note: 'A slightly cheaper everyday sketchbook removes the fear of "ruining" a fancy page.',
  },
  {
    tool: 'digital',
    title: 'Digital',
    startWith: [
      'Any tablet/laptop + just 2 brushes (one hard textured, one soft)',
      'Canvas around 2000px wide so strokes stay snappy',
      'Keep your layer stack tiny (sketch, flat color, light/shadow)',
    ],
    upgradeLater: [
      'Paper-feel matte screen protector for natural pen drag',
      'Custom subtle paper-grain overlay set at 4–8% Multiply',
      'A dedicated shortcut dial or keyboard keys for undo & flip canvas',
    ],
    note: 'Hide extra brush packs when practicing — fighting 200 brushes causes decision paralysis.',
  },
  {
    tool: 'paint',
    title: 'Paint / Markers',
    startWith: [
      'Limited 3-color starter (warm red, ochre/yellow, cool blue) + white',
      'One medium round brush (#6 or #8) and one larger flat brush',
      'Cold-press watercolor paper (200–300 gsm) or mixed-media pad',
    ],
    upgradeLater: [
      'Pocket brush pen (Pentel or Tombow Fudenosuke) for loose ink variation',
      'Tube gouache set for matte opaque flat layering',
      'Waterproof fineliner (0.3 / 0.5) so lines stay crisp under wet washes',
    ],
    note: 'Mixing every color from just 3 tubes instantly harmonizes your entire painting.',
  },
  {
    tool: 'nearby',
    title: "Whatever's nearby",
    startWith: [
      'Any ballpoint pen (amazing pressure sensitivity for shading)',
      'Sticky notes, printer paper, receipts, or the back of an envelope',
      'One highlighter or colored office pen for instant 2-tone value',
    ],
    upgradeLater: [
      'A refillable waterproof fountain pen you love holding',
      'A pocket staples-bound notebook that fits in a jacket pocket',
      'A single grey brush marker to drop effortless cast shadows',
    ],
    note: 'Low-stakes scrap paper produces some of the loosest, bravest drawings you’ll ever make.',
  },
];

export const CAREER_SECTIONS: CareerSection[] = [
  {
    id: 'portfolio',
    title: 'Build a focused portfolio',
    summary:
      'People hire or remember clarity over volume. A small cohesive set of 6–10 pieces beats 60 mismatched experiments.',
    steps: [
      { id: 'port-1', text: 'Pick 6–8 strongest pieces that match the kind of work you actually want to make more of.' },
      { id: 'port-2', text: 'Write one short line under each piece: what it was for, medium, and year.' },
      { id: 'port-3', text: 'Remove older pieces that no longer feel like you — keep them fondly in your private archive.' },
      { id: 'port-4', text: 'Put your contact email and 2-sentence bio clearly at the top of one simple page.' },
    ],
  },
  {
    id: 'sharing',
    title: 'Share work without burnout',
    summary:
      'Treat sharing like keeping a studio window open — not performing for an algorithm every single day.',
    steps: [
      { id: 'share-1', text: 'Choose 1 main home you own (a simple site, newsletter, or portfolio page) + 1 social platform.' },
      { id: 'share-2', text: 'Share process snaps (rough thumbnails, palette tests) so finished pieces aren’t your only posts.' },
      { id: 'share-3', text: 'Batch posting once a week or biweekly instead of checking numbers every hour.' },
    ],
  },
  {
    id: 'networking',
    title: 'Genuine networking & community',
    summary:
      'Good art networks start from real curiosity, not pitching. Treat peers like classmates in your DIY art school.',
    steps: [
      { id: 'net-1', text: 'Leave one specific, thoughtful note on work by 3 artists you genuinely admire each week.' },
      { id: 'net-2', text: 'Join a local sketchwalk, life-drawing night, or small online critique group (4–8 people).' },
      { id: 'net-3', text: 'When emailing an art director or gallery: short hello, 1 clear link, 1 sentence on why you reached out.' },
      { id: 'net-4', text: 'Stay in touch with peers at your own stage — they become tomorrow’s collaborators and art directors.' },
    ],
  },
  {
    id: 'sustainable',
    title: 'Pricing & sustainable habits',
    summary:
      'Protecting your energy and setting clear simple terms lets you keep making art for years instead of burning out in a month.',
    steps: [
      { id: 'sus-1', text: 'Track how long a piece actually takes (including sketching & revisions) so estimates stay honest.' },
      { id: 'sus-2', text: 'Always confirm scope, revision count (e.g., 2 rounds), timeline, and 50% deposit in writing.' },
      { id: 'sus-3', text: 'Keep 20–30% of your drawing time completely unmonetized — that’s where your real voice grows.' },
    ],
  },
];
