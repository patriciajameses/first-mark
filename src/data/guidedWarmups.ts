export type WarmupCategory = 'warmups' | 'perfection' | 'mediums';
export type MediumKind = 'graphite' | 'ink' | 'watercolor' | 'acrylic' | 'gouache';

export type AnimationKind =
  | 'ghosted-lines'
  | 'ellipses'
  | 'scribble-loops'
  | 'line-weight'
  | 'cross-contour'
  | 'hatching'
  | 'blind-contour'
  | 'one-line'
  | 'non-dominant'
  | 'messy-page'
  | 'blob-in'
  | 'speed-ladder'
  | 'wc-wet-on-wet'
  | 'wc-glaze'
  | 'wc-graded-wash'
  | 'wc-drybrush'
  | 'ac-opaque-layer'
  | 'ac-impasto'
  | 'ac-scumble'
  | 'ac-blend'
  | 'go-flat-matte'
  | 'go-light-over-dark'
  | 'go-consistency'
  | 'go-rewet-edge'
  | 'gr-broad-side'
  | 'ink-stippling'
  | 'ink-scumble';

export interface GuidedExercise {
  id: string;
  title: string;
  category: WarmupCategory;
  medium: MediumKind;
  mediumLabel: string;
  durationSec: number;
  animation: AnimationKind;
  summary: string;
  feelCue: string;
  steps: string[];
  trap: string;
  brushPreset: {
    color: string;
    size: number;
    alpha: number;
  };
}

export const WARMUP_CATEGORIES: Array<{ id: WarmupCategory; label: string }> = [
  { id: 'warmups', label: 'Lines & marks' },
  { id: 'perfection', label: 'Break perfectionism' },
  { id: 'mediums', label: 'Paint & sketch techniques' },
];

export const MEDIUM_FILTERS: Array<{ id: 'all' | MediumKind; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'watercolor', label: 'Watercolor' },
  { id: 'acrylic', label: 'Acrylic' },
  { id: 'gouache', label: 'Gouache' },
  { id: 'graphite', label: 'Graphite' },
  { id: 'ink', label: 'Ink' },
];

export const GUIDED_EXERCISES: GuidedExercise[] = [
  // ── LINES & MARKS (WARM-UPS) ──────────────────────────────────────────────
  {
    id: 'ghosted-lines',
    title: 'Ghosted straight lines',
    category: 'warmups',
    medium: 'ink',
    mediumLabel: 'Fineliner / Pencil',
    durationSec: 120,
    animation: 'ghosted-lines',
    summary: 'Mark two dots, hover the path twice without touching down, then commit one brisk stroke.',
    feelCue: 'Lock your wrist gently and swing the whole arm from the shoulder.',
    steps: [
      'Plot two anchor dots on the page.',
      'Ghost back and forth above the paper to find the rhythm.',
      'Lower the tip and pull one fast, confident line.',
    ],
    trap: 'Drawing slowly to “steer” the line creates wobble; speed brings smoothness.',
    brushPreset: { color: '#2a2431', size: 2.2, alpha: 0.92 },
  },
  {
    id: 'ellipses',
    title: 'Looped ellipses & circles',
    category: 'warmups',
    medium: 'graphite',
    mediumLabel: 'Graphite pencil',
    durationSec: 120,
    animation: 'ellipses',
    summary: 'Orbit loosely 2–3 times through the same ellipse before lifting so the curve balances naturally.',
    feelCue: 'Keep the motion continuous and light, like stirring tea.',
    steps: [
      'Start moving above the paper in a loose oval.',
      'Drop down lightly and trace 2–3 continuous loops.',
      'Lift smoothly while your arm is still moving.',
    ],
    trap: 'Pausing at the top or bottom makes corners pointy instead of rounded.',
    brushPreset: { color: '#3b3444', size: 1.8, alpha: 0.72 },
  },
  {
    id: 'scribble-loops',
    title: 'Loose figure-8 scribbles',
    category: 'warmups',
    medium: 'graphite',
    mediumLabel: 'Pencil / Brush pen',
    durationSec: 60,
    animation: 'scribble-loops',
    summary: 'Continuous figure-8 loops across the whole page to wake up your elbow and shoulder.',
    feelCue: 'Let your hand drift across the entire sheet without judging the shape.',
    steps: [
      'Breathe out and relax your grip to half strength.',
      'Loop continuously in sweeping figure-8 waves.',
      'Vary loop height from wide and slow to tight and lively.',
    ],
    trap: 'Choking up near the pencil tip locks your fingers and stiffens the mark.',
    brushPreset: { color: '#6b5079', size: 2.5, alpha: 0.65 },
  },
  {
    id: 'line-weight',
    title: 'Line weight swell',
    category: 'warmups',
    medium: 'ink',
    mediumLabel: 'Brush pen / Nib',
    durationSec: 120,
    animation: 'line-weight',
    summary: 'Shift pressure within one stroke: whisper-thin on the lit side, bold and grounded in shadow.',
    feelCue: 'Press lightly going into light, lean into the curve on the heavy side.',
    steps: [
      'Begin lightly with just the tip grazing the surface.',
      'Increase pressure gradually along the middle or shadow edge.',
      'Taper smoothly back to a fine hair-line exit.',
    ],
    trap: 'Uniform outline thickness flattens drawings into coloring-book shapes.',
    brushPreset: { color: '#2a2431', size: 3.4, alpha: 0.95 },
  },
  {
    id: 'cross-contour',
    title: 'Cross-contour wrapping',
    category: 'warmups',
    medium: 'ink',
    mediumLabel: 'Pen / Pencil',
    durationSec: 180,
    animation: 'cross-contour',
    summary: 'Curve ribbons across a simple oval to feel volume turning in 3D space.',
    feelCue: 'Imagine an ant walking over the bump of a soft pillow.',
    steps: [
      'Sketch a light outer oval silhouette.',
      'Wrap curved rib lines evenly, bowing outward in the middle.',
      'Space lines tighter near the rim so the form reads round.',
    ],
    trap: 'Drawing straight parallel bars across a form immediately flattens it.',
    brushPreset: { color: '#4d6d60', size: 1.9, alpha: 0.85 },
  },
  {
    id: 'hatching',
    title: 'Hatching & cross-hatching',
    category: 'warmups',
    medium: 'ink',
    mediumLabel: 'Fineliner / Dip pen',
    durationSec: 180,
    animation: 'hatching',
    summary: 'Build light, mid, and deep shadow cleanly with rhythmic parallel passes and angled cross-layers.',
    feelCue: 'Keep flicks evenly spaced and lift cleanly at the end of every stroke.',
    steps: [
      'Lay one neat diagonal pass across the shaded zone.',
      'Add a second angled pass only over the darker half.',
      'Cross tightly or sprinkle dots in the deepest core shadow.',
    ],
    trap: 'Chaotic back-and-forth zigzagging looks scratchy instead of sculptural.',
    brushPreset: { color: '#2a2431', size: 1.5, alpha: 0.88 },
  },

  // ── BREAK PERFECTIONISM ───────────────────────────────────────────────────
  {
    id: 'blind-contour',
    title: 'Blind contour (no peeking)',
    category: 'perfection',
    medium: 'ink',
    mediumLabel: 'Any pen',
    durationSec: 60,
    animation: 'blind-contour',
    summary: 'Watch only your subject and never glance down at the page until the timer chimes.',
    feelCue: 'Move your eyes and pen at the exact same slow, wandering speed.',
    steps: [
      'Pick one edge on your hand, mug, or plant to follow.',
      'Keep your eyes locked on that object the whole time.',
      'Let the funny, overlapping result exist without fixing it.',
    ],
    trap: 'Peeking ruins the magic — goofy proportions mean you did it right.',
    brushPreset: { color: '#6b5079', size: 2.3, alpha: 0.85 },
  },
  {
    id: 'one-line',
    title: 'Continuous one-line study',
    category: 'perfection',
    medium: 'ink',
    mediumLabel: 'Pen / Marker',
    durationSec: 60,
    animation: 'one-line',
    summary: 'Draw a full bottle, flower, or mug without lifting your pen once from start to finish.',
    feelCue: 'Double back over existing lines freely to travel to the next detail.',
    steps: [
      'Place the tip down and commit not to lift it.',
      'Weave from rim to handle to base in one graceful ribbon.',
      'Treat wandering connector lines as part of the charm.',
    ],
    trap: 'Stopping to plan ahead kills the flowing rhythm of one-line art.',
    brushPreset: { color: '#2a2431', size: 2.4, alpha: 0.9 },
  },
  {
    id: 'non-dominant',
    title: 'Non-dominant hand drawing',
    category: 'perfection',
    medium: 'graphite',
    mediumLabel: 'Pencil / Crayon',
    durationSec: 90,
    animation: 'non-dominant',
    summary: 'Switch to your opposite hand to silence your inner critic and rediscover expressive wobble.',
    feelCue: 'Laugh at the shakiness — notice how alive and honest the line feels.',
    steps: [
      'Move your pen to your non-dominant hand.',
      'Draw a simple cup, cat, or flower from memory or life.',
      'Stop as soon as you finish and resist cleaning it up.',
    ],
    trap: 'Trying to force neatness defeats the whole brain-reset.',
    brushPreset: { color: '#966270', size: 3.0, alpha: 0.78 },
  },
  {
    id: 'messy-page',
    title: 'Messy first-page ritual',
    category: 'perfection',
    medium: 'acrylic',
    mediumLabel: 'Anything nearby',
    durationSec: 30,
    animation: 'messy-page',
    summary: 'Ruin the intimidating white blank page in 20 seconds with wild marks, splashes, and big diagonals.',
    feelCue: 'Claim the page playfully before asking anything serious from it.',
    steps: [
      'Slash two loose curved arcs from corner to corner.',
      'Toss in a few carefree loops, dabs, and overlapping marks.',
      'Now the page is already started — perfection has left the room.',
    ],
    trap: 'Staring at a pristine first page makes every mark feel high-stakes.',
    brushPreset: { color: '#4d6d60', size: 9, alpha: 0.48 },
  },
  {
    id: 'blob-in',
    title: 'Big shapes before details',
    category: 'perfection',
    medium: 'gouache',
    mediumLabel: 'Brush / Marker / Wash',
    durationSec: 120,
    animation: 'blob-in',
    summary: 'Block in messy, oversized translucent blobs first; save crisp edges and tiny accents for the final 10%.',
    feelCue: 'Squint so everything blurs into just 3 big overlapping shapes.',
    steps: [
      'Lay down one large light atmospheric blob.',
      'Drop two medium darker blobs to establish weight and overlap.',
      'Finish with just 3 tiny crisp accents to snap it into focus.',
    ],
    trap: 'Rendering an eyelash or leaf vein before the whole mass balances.',
    brushPreset: { color: '#6889a3', size: 18, alpha: 0.42 },
  },
  {
    id: 'speed-ladder',
    title: '10s → 30s → 60s speed ladder',
    category: 'perfection',
    medium: 'graphite',
    mediumLabel: 'Pencil / Charcoal',
    durationSec: 100,
    animation: 'speed-ladder',
    summary: 'Draw the same subject three times faster and looser before slowing down slightly — instant flow.',
    feelCue: 'In 10 seconds you only have time for the truth of the big silhouette.',
    steps: [
      'First round (10s): catch only the sweep and tilt.',
      'Second round (30s): add major overlapping masses.',
      'Third round (60s): keep the same energy while refining two focal marks.',
    ],
    trap: 'Using tiny detail strokes during the 10-second capture phase.',
    brushPreset: { color: '#2a2431', size: 2.8, alpha: 0.72 },
  },

  // ── PAINT & SKETCH TECHNIQUES ─────────────────────────────────────────────
  // Watercolor
  {
    id: 'wc-wet-on-wet',
    title: 'Wet-on-wet bloom',
    category: 'mediums',
    medium: 'watercolor',
    mediumLabel: 'Watercolor',
    durationSec: 180,
    animation: 'wc-wet-on-wet',
    summary: 'Dampen the paper evenly first, then touch pigment in and watch soft blooms feather outward.',
    feelCue: 'Let the water do the blending instead of scrubbing back and forth.',
    steps: [
      'Brush a soft sheen of clean water across the area.',
      'Touch loaded color gently into the damp zone at one corner.',
      'Tilt slightly or drop a second hue to let the edges mingle.',
    ],
    trap: 'Going back in while it is half-dry creates muddy cauliflowers you did not plan.',
    brushPreset: { color: '#6889a3', size: 22, alpha: 0.24 },
  },
  {
    id: 'wc-glaze',
    title: 'Wet-on-dry glazing',
    category: 'mediums',
    medium: 'watercolor',
    mediumLabel: 'Watercolor',
    durationSec: 180,
    animation: 'wc-glaze',
    summary: 'Layer transparent tinted shapes over completely dry washes to mix luminous optical hues.',
    feelCue: 'Wait until the paper feels room-temperature cool-dry before glazing.',
    steps: [
      'Paint one pale translucent shape and let it dry completely.',
      'Float a second translucent hue right across part of the first.',
      'Notice the third gem-like color born purely where they overlap.',
    ],
    trap: 'Overworking a glaze lifts the lower layer and dulls transparency.',
    brushPreset: { color: '#966270', size: 20, alpha: 0.28 },
  },
  {
    id: 'wc-graded-wash',
    title: 'Graded wash',
    category: 'mediums',
    medium: 'watercolor',
    mediumLabel: 'Watercolor',
    durationSec: 150,
    animation: 'wc-graded-wash',
    summary: 'Smoothly fade a saturated sky or pond wash from rich pigment down to luminous bare paper.',
    feelCue: 'Work slightly tilted downward so a soft bead of paint feeds each pass.',
    steps: [
      'Pull one rich horizontal band at the top edge.',
      'Dip slightly in clean water and overlap the lower bead.',
      'Repeat with more water each row until it dissolves to light.',
    ],
    trap: 'Skipping clean water leaves a harsh striped horizon mid-wash.',
    brushPreset: { color: '#6b5079', size: 24, alpha: 0.28 },
  },
  {
    id: 'wc-drybrush',
    title: 'Drybrush texture',
    category: 'mediums',
    medium: 'watercolor',
    mediumLabel: 'Watercolor',
    durationSec: 120,
    animation: 'wc-drybrush',
    summary: 'Blot excess moisture off your brush and skim the flat side sideways so paper tooth breaks the mark.',
    feelCue: 'Perfect for shimmering pond ripples, stone walls, and distant foliage.',
    steps: [
      'Load pigment, then tap the brush once on a cloth or paper towel.',
      'Hold the handle low, nearly parallel to the paper.',
      'Drag lightly and fast so speckles of paper peek through.',
    ],
    trap: 'Too much water turns sparkling texture back into a solid stripe.',
    brushPreset: { color: '#4d6d60', size: 16, alpha: 0.45 },
  },

  // Acrylic
  {
    id: 'ac-opaque-layer',
    title: 'Opaque dark-to-light layering',
    category: 'mediums',
    medium: 'acrylic',
    mediumLabel: 'Acrylic',
    durationSec: 180,
    animation: 'ac-opaque-layer',
    summary: 'Establish a deep underpainting first, then carve luminous shapes directly on top with opaque strokes.',
    feelCue: 'Acrylic dries fast — build confidence by painting clean thick patches over darks.',
    steps: [
      'Cover the block with a rich dark mid-tone or twilight ground.',
      'Wait for a satin-dry skin, then dab a bold mid-value stroke.',
      'Top with clean bright highlights where light kisses the edge.',
    ],
    trap: 'Thinning bright layers too much makes them chalky over a dark base.',
    brushPreset: { color: '#e6d8be', size: 14, alpha: 0.88 },
  },
  {
    id: 'ac-impasto',
    title: 'Impasto palette knife',
    category: 'mediums',
    medium: 'acrylic',
    mediumLabel: 'Acrylic',
    durationSec: 180,
    animation: 'ac-impasto',
    summary: 'Spread thick buttery slabs of paint with a confident swipe so ridges catch real directional light.',
    feelCue: 'Think of frosting a cake in one clean pass — never mash flat.',
    steps: [
      'Pick up a small bead of thick paint along the knife edge.',
      'Angle the blade flat and glide it firmly across the canvas.',
      'Lift straight off to leave a crisp raised edge of pigment.',
    ],
    trap: 'Repeatedly smoothing over an impasto dab flattens its sculpted shine.',
    brushPreset: { color: '#d9b6c1', size: 18, alpha: 0.96 },
  },
  {
    id: 'ac-scumble',
    title: 'Dry scumbling',
    category: 'mediums',
    medium: 'acrylic',
    mediumLabel: 'Acrylic',
    durationSec: 150,
    animation: 'ac-scumble',
    summary: 'Scrub a whisper of light opaque paint in loose circles over a darker dry layer for soft misty glow.',
    feelCue: 'Use a stiff dry bristle brush and barely enough paint to cloud the air.',
    steps: [
      'Start with a fully dry darker underlayer.',
      'Wipe most of the lighter paint off onto a rag.',
      'Buff softly in swirling figure-8 motions until haze appears.',
    ],
    trap: 'Applying wet thick paint covers the underlayer completely instead of glowing.',
    brushPreset: { color: '#ede7f0', size: 22, alpha: 0.34 },
  },
  {
    id: 'ac-blend',
    title: 'Soft wet transition blend',
    category: 'mediums',
    medium: 'acrylic',
    mediumLabel: 'Acrylic',
    durationSec: 150,
    animation: 'ac-blend',
    summary: 'Place two distinct colors side by side, then weave quick criss-cross strokes across the seam.',
    feelCue: 'Move lightly and swiftly before acrylic sets — feather only the border.',
    steps: [
      'Lay down Color A on the left and Color B on the right.',
      'Clean or wipe the brush lightly.',
      'Sweep small diagonal X-strokes smoothly across the meeting line.',
    ],
    trap: 'Scrubbing too far into both colors collapses them into one flat mud tone.',
    brushPreset: { color: '#b8aad0', size: 16, alpha: 0.65 },
  },

  // Gouache
  {
    id: 'go-flat-matte',
    title: 'Flat matte velvet fill',
    category: 'mediums',
    medium: 'gouache',
    mediumLabel: 'Gouache',
    durationSec: 150,
    animation: 'go-flat-matte',
    summary: 'Mix heavy-cream consistency and pull overlapping even passes for gouache’s signature silky flat color.',
    feelCue: 'Gouache feels calmest at the texture of melted ice cream or heavy cream.',
    steps: [
      'Mix enough opaque creamy paint on the palette first.',
      'Pull steady overlapping bands from top to bottom.',
      'Let it dry undisturbed to reveal the matte velvety sheen.',
    ],
    trap: 'Patching dry spots with thinner paint causes uneven glossy streaks.',
    brushPreset: { color: '#6b5079', size: 20, alpha: 0.96 },
  },
  {
    id: 'go-light-over-dark',
    title: 'Light over dark highlights',
    category: 'mediums',
    medium: 'gouache',
    mediumLabel: 'Gouache',
    durationSec: 150,
    animation: 'go-light-over-dark',
    summary: 'Float crisp, creamy opaque highlights straight over rich dark washes — effortless petal & sparkle pop.',
    feelCue: 'Touch lightly with thick butter-consistency paint so you do not stir up the dark base.',
    steps: [
      'Paint and dry a deep plum or pond-dark background swatch.',
      'Load your brush with creamy pearl, rose, or buttercream gouache.',
      'Kiss the surface in single confident strokes — no scrubbing.',
    ],
    trap: 'Brushing back and forth reactivates the dark underneath and grays out your light.',
    brushPreset: { color: '#f6efe4', size: 10, alpha: 0.97 },
  },
  {
    id: 'go-consistency',
    title: 'Tea → milk → butter scale',
    category: 'mediums',
    medium: 'gouache',
    mediumLabel: 'Gouache',
    durationSec: 120,
    animation: 'go-consistency',
    summary: 'Test three water ratios side by side: airy watercolor wash, creamy semi-opaque layer, and velvety butter.',
    feelCue: 'Every great gouache painting climbs cleanly from thin tea to thick butter.',
    steps: [
      'Swatch 1 (Tea): mostly water, transparent glowing underwash.',
      'Swatch 2 (Milk): equal paint and water, smooth mid-layer coverage.',
      'Swatch 3 (Butter): straight from tube with a mist of water, crisp opacity.',
    ],
    trap: 'Painting the first layer at butter thickness traps you from layering later.',
    brushPreset: { color: '#4d6d60', size: 18, alpha: 0.72 },
  },
  {
    id: 'go-rewet-edge',
    title: 'Re-wet & soften one edge',
    category: 'mediums',
    medium: 'gouache',
    mediumLabel: 'Gouache',
    durationSec: 120,
    animation: 'go-rewet-edge',
    summary: 'Because gouache stays water-soluble, keep one crisp focal edge and melt the opposite edge with clean dampness.',
    feelCue: 'Crisp on the side facing light, whispered softly into the shadow.',
    steps: [
      'Paint a crisp opaque shape and let it settle.',
      'Dampen a clean soft brush and blot lightly.',
      'Kiss just the outer rim of one side to bloom it softly outward.',
    ],
    trap: 'Flooding the whole shape with water erases your crisp focal edge.',
    brushPreset: { color: '#966270', size: 16, alpha: 0.78 },
  },

  // Graphite & Ink extra techniques
  {
    id: 'gr-broad-side',
    title: 'Broad-side graphite shading',
    category: 'mediums',
    medium: 'graphite',
    mediumLabel: 'Graphite',
    durationSec: 120,
    animation: 'gr-broad-side',
    summary: 'Hold the pencil in an overhand grip so the wide side of the lead lays velvety powder gradients.',
    feelCue: 'Move in soft overlapping diagonal sweeps with feather-light weight.',
    steps: [
      'Hold your pencil flat with your thumb and fingers on top.',
      'Shade with the wide edge, never digging with the sharp point.',
      'Build darker value gently with a second pass instead of pressing hard.',
    ],
    trap: 'Pressing hard burnishes the paper shiny and leaves permanent grooves.',
    brushPreset: { color: '#3b3444', size: 16, alpha: 0.32 },
  },
  {
    id: 'ink-stippling',
    title: 'Ink stippling gradient',
    category: 'mediums',
    medium: 'ink',
    mediumLabel: 'Ink',
    durationSec: 150,
    animation: 'ink-stippling',
    summary: 'Tap rhythmic dots to control tone: dense clusters for velvet shadow, airy breathing space for light.',
    feelCue: 'Keep the nib vertical and bounce softly from the wrist like rain.',
    steps: [
      'Tap a dense band of crisp round dots along the shadow side.',
      'Gradually widen the gap between dots as you drift toward light.',
      'Pause and squint — pure dots blend optically into smooth tone.',
    ],
    trap: 'Angling the pen sideways turns crisp dots into tiny messy commas.',
    brushPreset: { color: '#2a2431', size: 2.2, alpha: 0.92 },
  },
  {
    id: 'ink-scumble',
    title: 'Expressive ink scumbling',
    category: 'mediums',
    medium: 'ink',
    mediumLabel: 'Ink',
    durationSec: 120,
    animation: 'ink-scumble',
    summary: 'Build rich atmospheric value using tiny tangled circular nests of ink line — ideal for foliage and moody skies.',
    feelCue: 'Let your pen wander organically without repeating any rigid grid.',
    steps: [
      'Start with wide, airy wandering loops in the lighter region.',
      'Tighten and layer smaller knots as you travel into shadow.',
      'Leave tiny glints of bright paper sparkling through the web.',
    ],
    trap: 'Making every loop identical reads mechanical instead of botanical.',
    brushPreset: { color: '#2a2431', size: 1.5, alpha: 0.82 },
  },
];
