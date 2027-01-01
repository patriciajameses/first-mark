import type { ToolMedium } from '../types';

export type MediumGuideId =
  | 'acrylic'
  | 'oil'
  | 'gouache'
  | 'watercolor'
  | 'digital'
  | 'illustration'
  | 'graphite-charcoal'
  | 'ink'
  | 'colored-pencils';

export interface MediumStyle {
  name: string;
  description: string;
  artists: string;
  imageSrc?: string; // Drop future image path (e.g. "/mediums/oil-alla-prima.jpg") here
}

export interface MediumTechnique {
  name: string;
  howTo: string;
  bestFor: string;
  watchOut: string;
}

export interface MediumPitfall {
  symptom: string;
  fix: string;
}

export interface MediumGuide {
  id: MediumGuideId;
  name: string;
  shortName: string;
  tagline: string;
  promptTool: ToolMedium;
  /** Optional hero plate image (drop into public/mediums/ and set path here) */
  imageSrc?: string;
  imageCaption?: string;
  /** Visual placeholder wash colors used until user adds images */
  platePalette: [string, string, string];
  colophon: {
    drying: string;
    opacity: string;
    surface: string;
    cleanup: string;
  };
  overview: string;
  essentials: string[];
  styles: MediumStyle[];
  techniques: MediumTechnique[];
  pitfalls: MediumPitfall[];
  starterExercise: {
    title: string;
    instructions: string;
    constraint: string;
    minutes: number;
  };
}

export const MEDIUM_GUIDES: MediumGuide[] = [
  {
    id: 'acrylic',
    name: 'Acrylic',
    shortName: 'Acrylic',
    tagline: 'Fast-drying, versatile, and fearless for layering dark to light.',
    promptTool: 'paint',
    platePalette: ['#6b5079', '#a9c1d4', '#efe1c4'],
    imageCaption: 'Add an acrylic reference or studio study plate here',
    colophon: {
      drying: '10–30 min',
      opacity: 'Semi-opaque to opaque',
      surface: 'Canvas, gessoed panel, heavy acrylic paper',
      cleanup: 'Water (soap before it dries)',
    },
    overview:
      'Acrylic bridges watercolor transparency and oil body in one forgiving tube. Because it dries permanently into a flexible film, you can paint bold corrections, stack crisp light strokes directly over deep darks, and experiment freely without long wait times.',
    essentials: [
      'Student or heavy-body set: Titanium White, Burnt Umber, Ultramarine, Cadmium/Hansa Yellow, Alizarin/Quinacridone Magenta',
      'Synthetic flat, filbert, and round brushes (sizes 2, 6, 10)',
      'Stay-wet palette or glass plate + spray bottle of water',
      'Gessoed canvas pad, wood panel, or 300 gsm acrylic paper',
    ],
    styles: [
      {
        name: 'Painterly Impressionism',
        description: 'Broken, rhythmic dabs of opaque color placed side by side so light shimmers optically.',
        artists: 'Monet (inspired), Lisa Congdon, modern plein-air painters',
      },
      {
        name: 'Bold Graphic Pop & Mid-Century',
        description: 'Flat crisp color blocks with clean hard edges, bold silhouettes, and playful color tension.',
        artists: 'David Hockney, Alex Katz, Jon Klassen',
      },
      {
        name: 'Textural Impasto Floral / Landscape',
        description: 'Sculpted buttery ridges built with palette knives and heavy-body acrylic or gel medium.',
        artists: 'Van Gogh (inspired), Erin Hanson',
      },
    ],
    techniques: [
      {
        name: 'Dark-to-light opaque layering',
        howTo: 'Establish a muted mid-dark underpainting first, let it skim dry, then place bright highlights cleanly on top.',
        bestFor: 'Luminous flowers, foliage, dramatic light edges, and fast corrections.',
        watchOut: 'Over-thinning light paint makes it chalky and ghostly over a dark ground.',
      },
      {
        name: 'Impasto palette knife',
        howTo: 'Lift a small bead of thick paint along the edge of a knife, angle nearly flat, and lay it down in one clean swipe.',
        bestFor: 'Petals, clouds, snow, sunlit water reflections, and energetic backgrounds.',
        watchOut: 'Pressing repeatedly back over wet impasto flattens its sculpted shine.',
      },
      {
        name: 'Dry scumbling',
        howTo: 'Wipe most lighter paint off a stiff dry brush and swirl lightly over a dry darker underlayer.',
        bestFor: 'Misty skies, atmospheric glow, soft clouds, and stone texture.',
        watchOut: 'Too much moisture turns hazy scumbling into a solid opaque patch.',
      },
      {
        name: 'Wet-into-wet seam blending',
        howTo: 'Apply two values side by side, wipe the brush slightly, and sweep brisk X-strokes across only the border.',
        bestFor: 'Skies, skin gradients, smooth pottery, and soft background bokeh.',
        watchOut: 'Overworking across the whole shape turns both hues into flat mud.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Paint dries dark or shifts value unexpectedly.',
        fix: 'Acrylic dries roughly 10–15% darker as its milky binder turns clear; mix slightly brighter than your target.',
      },
      {
        symptom: 'Muddy grays when mixing.',
        fix: 'Wipe your brush cleanly between warm and cool strokes and stop stirring mixtures past 2–3 pigments.',
      },
      {
        symptom: 'Brushes stiffening permanently.',
        fix: 'Keep working brushes wet in water while painting and rinse immediately after switching away from them.',
      },
    ],
    starterExercise: {
      title: 'Three-value acrylic underpainting + highlight dabs',
      instructions:
        'Cover a small card in muted plum or slate, block in two bold mid-value shapes, then finish with five thick bright strokes where light hits.',
      constraint: 'Use only a flat brush and zero water thinning on the final five strokes.',
      minutes: 25,
    },
  },
  {
    id: 'oil',
    name: 'Oil painting',
    shortName: 'Oil',
    tagline: 'Rich, slow-drying velvet pigment built for luminous blending and glazing.',
    promptTool: 'paint',
    platePalette: ['#4f5f59', '#9e8b76', '#2e2734'],
    imageCaption: 'Add an oil painting study or palette photo here',
    colophon: {
      drying: '2–7 days (touch-dry)',
      opacity: 'Transparent to rich opaque',
      surface: 'Oil-primed linen, gessoed canvas, cradled wood panel',
      cleanup: 'Linseed/walnut oil wipe + brush soap (low-odor)',
    },
    overview:
      'Oil paint gives you unhurried time — colors stay buttery and workable for hours or days, letting you sculpt soft lost edges, melt subtle light transitions, and build jewel-like translucent glazes with unmatched richness.',
    essentials: [
      'Core split palette: Titanium White, Yellow Ochre, Burnt Umber, Ultramarine Blue, Alizarin Crimson (or Magenta), Hansa Yellow',
      'Hog bristle flats/filberts + 1 soft synthetic round for detail',
      'Refined linseed or walnut oil (for solvent-free painting) + paper towels',
      'Glass or sealed wooden palette + gessoed board or canvas panel',
    ],
    styles: [
      {
        name: 'Alla Prima (Direct Painting)',
        description: 'Completed in one fresh sitting with confident wet-into-wet brushwork and lively color temperature shifts.',
        artists: 'John Singer Sargent, Joaquín Sorolla, Alla Prima masters',
      },
      {
        name: 'Atmospheric Tonalism / Nocturne',
        description: 'Close-value harmonies, poetic fog, quiet evening skies, and soft dissolved edges.',
        artists: 'James McNeill Whistler, George Inness, Edward Hopper',
      },
      {
        name: 'Classical Glazed Realism',
        description: 'Transparent darks paired with crisp thick lights layered over dried tonal underpaintings.',
        artists: 'Vermeer, Rembrandt, Caravaggio',
      },
    ],
    techniques: [
      {
        name: 'Fat over lean',
        howTo: 'Keep lower layers thinner and drier; add slightly more oil or thicker paint as you move into upper layers.',
        bestFor: 'Archival longevity so upper paint films stay flexible without cracking.',
        watchOut: 'Never seal thick glossy oil paint underneath a fast-drying lean wash.',
      },
      {
        name: 'Indirect glazing',
        howTo: 'Wait until a bright or monochrome layer is dry, then float a thin transparent hue mixed with medium over it.',
        bestFor: 'Glowing skin shadows, backlit fabrics, emerald ponds, and moody skies.',
        watchOut: 'Avoid opaque white in glazes — it clouds transparency into milk.',
      },
      {
        name: 'Lost & found edges',
        howTo: 'Keep edges crisp at the focal point and gently feather shadow boundaries into neighboring background tones.',
        bestFor: 'Creating instant depth, softness, and cinematic realism.',
        watchOut: 'Making every single edge sharp breaks optical air and depth.',
      },
      {
        name: 'Wipe-out tonal sketching',
        howTo: 'Tone the canvas with thin Burnt Umber, then lift bright light shapes directly out with a rag or cotton swab.',
        bestFor: 'Fearless portraits and still-lifes without pencil anxiety.',
        watchOut: 'Avoid over-saturating the initial wash so wiped highlights stay luminous.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Color turns gray or dead on the canvas.',
        fix: 'Premix larger clean piles on the palette and place strokes down decisively rather than stirring on canvas.',
      },
      {
        symptom: 'Over-blending into plastic smoothness.',
        fix: 'Leave intentional brush direction in transitions; step back two paces to let eyes do the blending.',
      },
      {
        symptom: 'Messy solvent fumes.',
        fix: 'Paint solvent-free by wiping excess paint on rags and thinning gently with walnut or linseed oil + soap cleanup.',
      },
    ],
    starterExercise: {
      title: 'Monochrome wipe-out still life',
      instructions:
        'Rub a thin warm umber veil over a panel, wipe out light planes of a mug or pear with a rag, then drop just three crisp highlights.',
      constraint: 'Limit yourself to one pigment plus Titanium White.',
      minutes: 45,
    },
  },
  {
    id: 'gouache',
    name: 'Gouache',
    shortName: 'Gouache',
    tagline: 'Velvety matte opacity that stays reactivable — a sketchbook painter’s dream.',
    promptTool: 'paint',
    platePalette: ['#d9b6c1', '#6b5079', '#4d6d60'],
    imageCaption: 'Add a gouache study or sketchbook spread here',
    colophon: {
      drying: '5–15 min (matte finish)',
      opacity: 'Opaque watercolor (reactivable)',
      surface: '300 gsm cold-press or hot-press cotton watercolor paper',
      cleanup: 'Water only (dries matte & re-wets easily)',
    },
    overview:
      'Think of gouache as watercolor with rich matte covering power. You can paint translucent washes first, lay silky poster-flat shapes on top, and drop bright chalky petal highlights straight over deep twilight shadows — and because it dries glare-free, it photographs and scans beautifully.',
    essentials: [
      'Primary set + Titanium/Zinc White + warm/cool neutrals (Ochre, Burnt Sienna, Ultramarine, Cyan, Magenta, Lemon Yellow)',
      'Soft synthetic flat and round brushes (holds creamy load cleanly)',
      'Thick 300 gsm cold-press or hot-press watercolor sketchbook',
      'Ceramic palette + mist bottle to keep creamy mixes supple',
    ],
    styles: [
      {
        name: 'Storybook & Editorial Flat Gouache',
        description: 'Velvet opaque blocks paired with crisp drybrush grain, gentle character shapes, and nostalgic warmth.',
        artists: 'Mary Blair, Eyvind Earle, Carson Ellis',
      },
      {
        name: 'Plein-Air Landscape Studies',
        description: 'Pocket-sized postcards capturing sunlit cafés, clouds, and shadows with fast matte precision.',
        artists: 'James Gurney, Nathan Fowkes, Lena Rivo',
      },
      {
        name: 'Mixed Gouache & Colored Pencil',
        description: 'Matte gouache massing topped with delicate pencil hatching and botanical line accents.',
        artists: 'Modern picture-book & botanical illustrators',
      },
    ],
    techniques: [
      {
        name: 'Tea → milk → butter progression',
        howTo: 'Start thin like tea for transparent washes, move to milky semi-opaque midtones, and finish with creamy butter highlights.',
        bestFor: 'Clean layering without mud or reactivated streaks.',
        watchOut: 'Starting with butter-thick paint leaves nowhere to go for final accents.',
      },
      {
        name: 'Light over dark accents',
        howTo: 'Wait for dark layers to dry matte, load thick creamy light pigment, and kiss the paper lightly in one stroke.',
        bestFor: 'White blossoms, sparkles on water, sunlit hair, and snow flecks.',
        watchOut: 'Brushing back and forth lifts the dark underneath into muddy gray.',
      },
      {
        name: 'Flat matte velvet fill',
        howTo: 'Mix plenty of heavy-cream consistency paint beforehand and pull overlapping even passes without revisiting drying spots.',
        bestFor: 'Graphic skies, bold garments, architecture, and storybook backgrounds.',
        watchOut: 'Patching half-dry spots causes uneven streaks and tide marks.',
      },
      {
        name: 'Re-wet & soften one edge',
        howTo: 'Kiss just the outer rim of a dry shape with a clean damp blotted brush to melt one edge softly into the paper.',
        bestFor: 'Soft shadow transitions and dreamy impressionist petals.',
        watchOut: 'Flooding the whole shape erases your crisp focal silhouette.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Value shift surprises as paint dries.',
        fix: 'Dark colors dry slightly lighter and light colors dry slightly darker in gouache — swatch small dry test tabs first.',
      },
      {
        symptom: 'Muddy lower layers reactivating.',
        fix: 'Keep top layers thicker than bottom layers and commit each brushstroke without scrubbing.',
      },
      {
        symptom: 'Cracking on flexible pages.',
        fix: 'Avoid piling thick pure tube paint straight from the cap; mist lightly to smooth cream consistency.',
      },
    ],
    starterExercise: {
      title: 'Night-sky postcard (dark wash → bright accents)',
      instructions:
        'Paint a thin indigo/plum wash across a small card, add opaque mid-tone tree silhouettes, then dot glowing buttercream windows or stars.',
      constraint: 'No sketching pencil lines — shape everything straight with the brush.',
      minutes: 20,
    },
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    shortName: 'Watercolor',
    tagline: 'Luminous transparency driven by water timing, air, and bare white paper.',
    promptTool: 'paint',
    platePalette: ['#a9c1d4', '#b8aad0', '#9eb8a7'],
    imageCaption: 'Add a watercolor wash or botanical study here',
    colophon: {
      drying: '3–15 min (depends on wetness)',
      opacity: 'Transparent (light glows from paper)',
      surface: '100% cotton 300 gsm cold-press or rough paper',
      cleanup: 'Water only',
    },
    overview:
      'Watercolor paints with light itself: the white of the paper shines back through every transparent veil. Instead of forcing every pixel, you partner with water — timing dampness, tilting the board, and letting soft blooms settle naturally.',
    essentials: [
      'Split primary pan set (warm & cool yellow, red, blue) + Burnt Sienna',
      'Soft quill/round brush (#8 or #10) with a fine snapping point + small detail round (#2)',
      '100% cotton 300 gsm paper (makes an enormous difference for even blooms)',
      'Two water jars (clean & rinse) + cotton cloth or paper towel for blotting',
    ],
    styles: [
      {
        name: 'Loose Atmospheric / Impressionist',
        description: 'Soft wet-on-wet washes mingling directly on the sheet with minimal pencil planning.',
        artists: 'J.M.W. Turner, John Singer Sargent, Alvaro Castagnet',
      },
      {
        name: 'Botanical Realism',
        description: 'Patient layered glazes building crisp translucent petal veins, dew drops, and delicate stem volume.',
        artists: 'Maria Sibylla Merian, contemporary botanical artists',
      },
      {
        name: 'Urban Ink & Wash',
        description: 'Expressive waterproof fineliner sketches filled swiftly with sunlit airy pigment splashes.',
        artists: 'Urban Sketchers, Liz Steel, Felix Scheinberger',
      },
    ],
    techniques: [
      {
        name: 'Wet-on-wet bloom',
        howTo: 'Glaze clean water evenly until paper looks satiny (no puddles), then touch color in and let edges breathe.',
        bestFor: 'Clouds, garden backgrounds, misty hills, and dreamy floral halos.',
        watchOut: 'Touching back in when half-damp creates unintentional cauliflower backruns.',
      },
      {
        name: 'Graded wash',
        howTo: 'Tilt the paper slightly; pull a saturated top stroke, then overlap downward adding more clean water each row.',
        bestFor: 'Clear skies, serene water surfaces, and atmospheric shadows.',
        watchOut: 'Work briskly so the bottom bead stays wet until the final pull.',
      },
      {
        name: 'Wet-on-dry glazing',
        howTo: 'Wait until the base wash is cool-dry to the touch, then float a fresh transparent hue cleanly over part of it.',
        bestFor: 'Cast shadows, overlapping leaves, jewel-toned optical mixing.',
        watchOut: 'Excessive scrubbing lifts the pigment underneath.',
      },
      {
        name: 'Drybrush & lifting',
        howTo: 'Blot a brush nearly dry to skip sparkle across paper tooth, or lift soft highlights out with a thirsty clean brush.',
        bestFor: 'Shimmering pond light, tree bark, distant roofs, and soft cloud edges.',
        watchOut: 'Staining pigments (like Phthalo Blue) lift less cleanly than granulating earth tones.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Harsh edges and muddy paper buckling.',
        fix: 'Upgrade to 100% cotton 300 gsm paper and tape edges flat before big wet washes.',
      },
      {
        symptom: 'Washed-out pale paintings.',
        fix: 'Watercolor dries ~30% lighter; mix pigment noticeably richer than it looks wet in the dish.',
      },
      {
        symptom: 'Losing all white sparkles.',
        fix: 'Plan the brightest whites before painting — leave bare paper untouched (or mask gently).',
      },
    ],
    starterExercise: {
      title: 'Two-color sky & water reflection bloom',
      instructions:
        'Dampen the full rectangle, drop mist blue across the top and dusty rose near the horizon, let it mingle untouched, then glaze three calm dark ripples once dry.',
      constraint: 'Touch no area more than twice while it is wet.',
      minutes: 15,
    },
  },
  {
    id: 'digital',
    name: 'Digital art',
    shortName: 'Digital',
    tagline: 'Infinite experimentation, layers, and painterly texture without setup friction.',
    promptTool: 'digital',
    platePalette: ['#b8aad0', '#6889a3', '#f2e8f5'],
    imageCaption: 'Add a digital painting, brush test, or WIP layer study here',
    colophon: {
      drying: 'Instant',
      opacity: 'Full control (pressure + blending modes)',
      surface: 'Drawing tablet / iPad (Procreate, CSP, Krita, Photoshop)',
      cleanup: 'Save & export',
    },
    overview:
      'Digital painting shines when you borrow the restraint of traditional media — limiting yourself to 2–3 expressive brushes, a locked value structure, and a warm paper-grain overlay so the screen feels tactile instead of airbrushed.',
    essentials: [
      'Tablet or stylus with pressure sensitivity (matte screen protector helps mimic tooth)',
      'Just 3 core brushes: 1 textured round/chalk, 1 flat oil/gouache bristle, 1 crisp pencil/ink liner',
      'Canvas preset around 2400×3000 px at 300 DPI with neutral tinted ground',
      'Flip-canvas horizontal shortcut + grayscale value-check layer on top',
    ],
    styles: [
      {
        name: 'Painterly Concept & Visual Development',
        description: 'Dramatic light keys, lassoed clean shapes, and textured oil/chalk brushwork.',
        artists: 'Craig Mullins, Marco Bucci, Nathan Fowkes',
      },
      {
        name: 'Grainy Risograph / Editorial Digital',
        description: 'Limited spot-color layers, subtle halftones, paper texture overlays, and charming misregistration.',
        artists: 'Contemporary indie zine & editorial illustrators',
      },
      {
        name: 'Soft Cel-Shaded / Line-and-Wash',
        description: 'Crisp expressive line art paired with soft gradient washes and Multiply shadow layers.',
        artists: 'Studio Ghibli-inspired illustrators, comic artists',
      },
    ],
    techniques: [
      {
        name: 'Value check + color grading',
        howTo: 'Keep a pure black layer set to Saturation (or Color) at the very top so you can toggle grayscale instantly.',
        bestFor: 'Spotting flat compositions and muddy shadows before adding polish.',
        watchOut: 'Never paint the entire piece purely in grayscale without warming shadow hues afterward.',
      },
      {
        name: 'Blending modes with restraint',
        howTo: 'Use Multiply for cohesive cast shadows, Overlay/Soft Light for gentle sun glow, and keep main painting on Normal.',
        bestFor: 'Cohesive atmospheric light without repainting every shape manually.',
        watchOut: 'Overusing Color Dodge or Airbrush gradients makes work feel synthetic and plastic.',
      },
      {
        name: 'Alpha lock & clipping masks',
        howTo: 'Clip shadow/texture layers to a flat silhouette so you can shade recklessly without losing crisp borders.',
        bestFor: 'Fast color variation tests and clean editorial shapes.',
        watchOut: 'Don’t forget to flatten or paint across boundaries later to keep edges lively.',
      },
      {
        name: 'Tactile paper-tooth finish',
        howTo: 'Place a subtle scanned paper/linen texture layer on Multiply at 8–18% opacity over your finished piece.',
        bestFor: 'Unifying brushwork with organic analog warmth.',
        watchOut: 'Heavy textures at high opacity flatten deep shadows into chalk.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Zoomed-in 400% rendering trap.',
        fix: 'Spend 80% of your time zoomed out to full-screen view (or a tiny navigator thumbnail) so big shapes win.',
      },
      {
        symptom: 'Over-relying on Undo & soft airbrushes.',
        fix: 'Pick a textured hard brush and paint over mistakes cleanly like gouache instead of hitting Undo ten times.',
      },
      {
        symptom: 'Collecting 200 brushes instead of drawing.',
        fix: 'Restrict yourself to one pencil, one flat bristle, and one soft blender for an entire month.',
      },
    ],
    starterExercise: {
      title: 'One-layer, one-brush digital gouache study',
      instructions:
        'Set a tinted neutral background, lock yourself to one textured flat brush on a single layer, and paint a sunlit window or mug in 25 minutes.',
      constraint: 'Zero Undo allowed for the first 10 minutes — paint over changes directly.',
      minutes: 25,
    },
  },
  {
    id: 'illustration',
    name: 'Illustration',
    shortName: 'Illustration',
    tagline: 'Visual storytelling where composition, silhouette, and mood say everything.',
    promptTool: 'nearby',
    platePalette: ['#d9b6c1', '#efe1c4', '#4d6d60'],
    imageCaption: 'Add an illustration thumbnail sheet or story spread here',
    colophon: {
      drying: 'Varies by media',
      opacity: 'Mixed / graphic',
      surface: 'Sketchbook thumbnails → final paper or screen',
      cleanup: 'Hybrid analog + scan cleanup',
    },
    overview:
      'Illustration isn’t tied to one tool — it’s the craft of shaping an idea so a viewer feels a story in a single glance. Clear silhouettes, purposeful focal points, cohesive limited palettes, and expressive shapes matter more than photoreal detail.',
    essentials: [
      'Small thumbnail notebook (tiny 5×7 cm frames kill composition fear)',
      'Value marker trio (light, mid, dark gray) or simple pencil for planning',
      'Your favorite final medium (gouache, ink + wash, colored pencil, or digital)',
      'Curated reference folder organized by lighting, pose, and prop shape',
    ],
    styles: [
      {
        name: 'Children’s Picture Book / Whimsical',
        description: 'Warm expressive proportions, tactile textures, hand-lettered charm, and inviting storybook light.',
        artists: 'Beatrix Potter, Quentin Blake, Oliver Jeffers',
      },
      {
        name: 'Editorial & Conceptual',
        description: 'Clever visual metaphors, tight limited color schemes (2–4 hues), and bold eye-catching shapes.',
        artists: 'Christoph Niemann, Malika Favre, Olimpia Zagnoli',
      },
      {
        name: 'Botanical / Narrative Fantasy',
        description: 'Lush decorative linework, ornate flora, dreamy atmospheric framing, and delicate color storytelling.',
        artists: 'Alphonse Mucha, Arthur Rackham, Kay Nielsen',
      },
    ],
    techniques: [
      {
        name: '3–6 thumbnail planning',
        howTo: 'Draw tiny postage-stamp boxes first testing camera angle, crop, and big light-vs-dark placement before enlarging.',
        bestFor: 'Catching boring compositions in 5 minutes instead of 5 hours.',
        watchOut: 'Skipping thumbnails leaves you committed to your first safe eye-level guess.',
      },
      {
        name: '60 / 30 / 10 color ratio',
        howTo: 'Assign 60% dominant calm hue, 30% supporting color, and save 10% vivid accent solely for your focal point.',
        bestFor: 'Instant palette harmony without muddy rainbows.',
        watchOut: 'Giving every object equal saturation makes nothing stand out.',
      },
      {
        name: 'Clear silhouette read',
        howTo: 'Fill your character or prop solid black mentally — check if their action, prop, and mood still read immediately.',
        bestFor: 'Memorable character design and dynamic storytelling poses.',
        watchOut: 'Tucking hands and props inside the torso contour flattens the silhouette.',
      },
      {
        name: 'Focal hierarchy (detail gradient)',
        howTo: 'Concentrate crisp contrast, rich edge detail, and highest saturation around the story center; simplify edges toward corners.',
        bestFor: 'Directing the viewer’s eye effortlessly around the frame.',
        watchOut: 'Drawing every background brick and leaf as sharply as the hero.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Drawing directly at full scale with no plan.',
        fix: 'Spend 10 minutes on 4 tiny value thumbnails before committing to final paper.',
      },
      {
        symptom: 'Stiff, lifeless characters in pretty settings.',
        fix: 'Sketch the loose curved line of action first, then hang clothes and props along that flow.',
      },
      {
        symptom: 'Copying style instead of observing life.',
        fix: 'Pull props, poses, and lighting from real life photos, then exaggerate shapes deliberately.',
      },
    ],
    starterExercise: {
      title: 'Four postage-stamp story thumbnails',
      instructions:
        'Pick one simple moment (“waiting for rain under a doorway”). Sketch 4 tiny 5 cm boxes using only light gray, mid gray, and dark ink — varying camera height each time.',
      constraint: 'Spend no more than 3 minutes per thumbnail.',
      minutes: 15,
    },
  },
  {
    id: 'graphite-charcoal',
    name: 'Graphite & charcoal',
    shortName: 'Graphite / Charcoal',
    tagline: 'Pure tonal drama, tactile tooth, and effortless value mastery.',
    promptTool: 'pencil',
    platePalette: ['#3d3b42', '#8f8b94', '#edeae4'],
    imageCaption: 'Add a graphite or charcoal tonal study here',
    colophon: {
      drying: 'Instant (seal charcoal lightly)',
      opacity: 'Powder-soft to deep velvet black',
      surface: 'Toothy drawing paper, newsprint, toned cotton rag',
      cleanup: 'Kneaded eraser + wash hands',
    },
    overview:
      'Stripping color away removes half the overwhelm of drawing so you can focus purely on edge, form, and luminous value. Graphite brings delicate precision and sheen; willow/compressed charcoal delivers sweeping velvet darks and sculptural energy.',
    essentials: [
      'Graphite range: 2H (light layout), HB, 2B, 4B/6B (rich shadows)',
      'Willow or vine charcoal sticks + 1 compressed charcoal pencil for deep accents',
      'Kneaded eraser (dab/lift highlights like a paintbrush) + vinyl eraser for crisp edges',
      'Mid-tooth sketchbook or toned gray/tan paper + white chalk pencil',
    ],
    styles: [
      {
        name: 'Academic / Chiaroscuro Realism',
        description: 'Sculptural light-and-shadow modeling with clean terminator lines and crisp reflective lights.',
        artists: 'John Singer Sargent (charcoal), Albrecht Dürer, Kathe Kollwitz',
      },
      {
        name: 'Expressive Gesture & Life Drawing',
        description: 'Fast sweeping broad-side charcoal strokes capturing raw weight, breath, and human posture.',
        artists: 'Edgar Degas, Henri Matisse, Egon Schiele',
      },
      {
        name: 'Toned Paper & White Chalk',
        description: 'Drawing straight from mid-tone outward — charcoal for shadow, chalk solely for sunlit planes.',
        artists: 'Leonardo da Vinci, Peter Paul Rubens',
      },
    ],
    techniques: [
      {
        name: 'Broad-side overhand shading',
        howTo: 'Hold the pencil flat with thumb underneath and lay silky wide diagonal passes with the side of the lead.',
        bestFor: 'Smooth skin, soft shadows, and covering large masses rapidly.',
        watchOut: 'Pressing hard with the needle tip gouges grooves and creates shiny streaks.',
      },
      {
        name: 'Subtle reductive erasing',
        howTo: 'Mass a soft charcoal midtone over the entire area first, then “draw” bright light shapes with a pinched kneaded eraser.',
        bestFor: 'Luminous glass, backlit clouds, portraits, and dreamy fog.',
        watchOut: 'Dragging dirty erasers smears highlights instead of lifting them cleanly.',
      },
      {
        name: 'Three-value massing (light / shadow)',
        howTo: 'Group all lit planes lighter than step 4 and all shadow planes darker than step 6 — never cross the gap carelessly.',
        bestFor: 'Dramatic readability even from across the room.',
        watchOut: 'Making reflected light inside shadows as bright as the lit side.',
      },
      {
        name: 'Soft blending (with discipline)',
        howTo: 'Tap or feather transitions gently with a chamois, tissue, or brush — leave crisp untouched marks in focal spots.',
        bestFor: 'Velvet shadows and atmospheric background distance.',
        watchOut: 'Finger-smudging the whole drawing introduces skin oil and flattens texture.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Drawings look washed-out gray with no punch.',
        fix: 'Commit one crisp dark accent (6B or compressed charcoal) in the deepest occlusion shadow.',
      },
      {
        symptom: 'Muddy smudging from your resting hand.',
        fix: 'Slip a clean spare sheet of scrap paper underneath your palm while shading.',
      },
      {
        symptom: 'Shiny metallic glare on dark graphite.',
        fix: 'Switch to matte charcoal for rich velvety blacks that never reflect light.',
      },
    ],
    starterExercise: {
      title: 'Two-value cup or sphere using kneaded eraser',
      instructions:
        'Cover a square softly in willow charcoal, carve out the lit side with a kneaded eraser, darken the core shadow cleanly, and keep reflected light quiet.',
      constraint: 'Zero outlines allowed — let value changes define every edge.',
      minutes: 20,
    },
  },
  {
    id: 'ink',
    name: 'Ink',
    shortName: 'Ink',
    tagline: 'Confident permanent marks, rich calligraphic rhythm, and crisp contrast.',
    promptTool: 'pencil',
    platePalette: ['#24202b', '#7f7889', '#f2efe9'],
    imageCaption: 'Add an ink linework, hatching, or wash study here',
    colophon: {
      drying: 'Seconds (fineliner) to 1–5 min (wash)',
      opacity: 'Bold graphic black + translucent dilute washes',
      surface: 'Smooth bristol, hot-press watercolor, bleedproof sketchbook',
      cleanup: 'Water wipe (dip pens) / cap tightly',
    },
    overview:
      'Ink teaches bravery because every mark stays on the page. That permanence strips away timid fiddling and rewards clean rhythm, intentional line weight, bold spotted blacks, and serene sumi-ink washes.',
    essentials: [
      'Waterproof fineliners (0.1, 0.3, 0.5 mm) for crisp line control',
      'Flexible brush pen or fountain/dip nib for expressive thick-to-thin curves',
      'Bottle of black ink (or India/sumi ink) + soft water brush for tonal washes',
      'Smooth bleedproof paper (hot-press cotton if adding wet washes)',
    ],
    styles: [
      {
        name: 'Fine-Line Botanical & Hatching',
        description: 'Architectural delicacy, rhythmic cross-hatching, and airy negative white space.',
        artists: 'Alphonso Dunn, Franklin Booth, Ernst Haeckel',
      },
      {
        name: 'Sumi-e & Brush Ink Wash',
        description: 'Single-breath expressive strokes shifting effortlessly from velvet black to misty silver wash.',
        artists: 'East Asian sumi masters, Sengai, modern calligraphic illustrators',
      },
      {
        name: 'Noir Graphic / Spotting Blacks',
        description: 'Bold dramatic masses of pure solid black balanced against stark paper white.',
        artists: 'Mike Mignola, Sergio Toppi, Aubrey Beardsley',
      },
    ],
    techniques: [
      {
        name: 'Line weight hierarchy',
        howTo: 'Whisper-thin lines for interior texture and lit sides; bold thick lines for overlapping silhouettes and ground shadows.',
        bestFor: 'Instant 3D depth without adding a single drop of shading.',
        watchOut: 'Tracing the whole object at one flat uniform thickness.',
      },
      {
        name: 'Directional hatching & cross-hatching',
        howTo: 'Curve hatch lines along the form surface; add angled counter-passes only inside darker shadow steps.',
        bestFor: 'Sculptural value modeling with clean classic craft.',
        watchOut: 'Tight messy scribbles that flatten curved volumes.',
      },
      {
        name: 'Stippling (pointillism in ink)',
        howTo: 'Hold the pen upright and bounce lightly to build velvety gradients through dot density alone.',
        bestFor: 'Soft mist, stone, fruit skins, and meditative quiet drawing sessions.',
        watchOut: 'Dragging sideways turns dots into distracting tiny dashes.',
      },
      {
        name: 'Dilute ink wash',
        howTo: 'Drop two ratios of ink+water into dishes (pale mist & medium slate) to glaze dramatic mood before/after linework.',
        bestFor: 'Rainy streetscapes, moody skies, and quick atmospheric studies.',
        watchOut: 'Always verify your liner is waterproof before washing over it.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Hairy, broken tentative contour lines.',
        fix: 'Ghost the line twice above the page, then pull one single smooth stroke from elbow or shoulder.',
      },
      {
        symptom: 'Over-hatching every inch until it’s black.',
        fix: 'Guard 40–50% clean white paper breathing room — white space creates light.',
      },
      {
        symptom: 'Ink feathering or bleeding through.',
        fix: 'Switch to heavier smooth bristol or 300 gsm hot-press paper designed for wet ink.',
      },
    ],
    starterExercise: {
      title: 'Direct-ink object (no pencil safety net)',
      instructions:
        'Pick one everyday object near you — keys, teapot, house plant — and draw it straight in pen using thin lines on lit edges and bold black shadows.',
      constraint: 'Zero pencil underdrawing and zero white-out.',
      minutes: 15,
    },
  },
  {
    id: 'colored-pencils',
    name: 'Colored pencils',
    shortName: 'Colored pencils',
    tagline: 'Portable, luminous optical blending layered slowly like stained glass.',
    promptTool: 'pencil',
    platePalette: ['#d9b6c1', '#9eb8a7', '#efe1c4'],
    imageCaption: 'Add a colored pencil layering or swatch study here',
    colophon: {
      drying: 'Instant (clean & travel-ready)',
      opacity: 'Translucent builds → glossy burnished finish',
      surface: 'Medium-tooth cotton, stonehenge, Bristol vellum, toned paper',
      cleanup: 'Zero mess (sharpener + kneaded eraser)',
    },
    overview:
      'Colored pencils shine through patient, glowing layering: instead of scrubbing a single heavy color, you weave 3–6 whisper-light hues optically over paper tooth until colors hum together with rich texture and warmth.',
    essentials: [
      'Small quality wax- or oil-based set (12–24 hues; Polychromos = crisp oil core, Prismacolor = buttery wax)',
      'Sharp handheld metal sharpener (dull tips ruin paper tooth early)',
      'Colorless blender pencil (optional) + clean white pencil for gentle toning',
      'Medium-tooth paper (white or soft warm gray/sandstone tone)',
    ],
    styles: [
      {
        name: 'Soft Botanical & Nature Journals',
        description: 'Crisp layered leaf veining, sunlit fruit gradients, and charming field-guide annotations.',
        artists: 'Modern botanical & naturalist sketchbook artists',
      },
      {
        name: 'Tactile Pastel-Book Illustration',
        description: 'Grainy velvety fills over colored/toned paper with loose charcoal-soft edges.',
        artists: 'Picture-book & indie zine illustrators',
      },
      {
        name: 'Hyper-Luminous Optical Layering',
        description: 'Smooth glassy depth achieved by burnishing complementary tones gently over multiple passes.',
        artists: 'Contemporary colored-pencil portrait & still-life artists',
      },
    ],
    techniques: [
      {
        name: 'Light circular layering',
        howTo: 'Hold near the back of the pencil and shade tiny feather-light circles, shifting hues gently with each pass.',
        bestFor: 'Luminous smooth gradients without crushing the paper tooth.',
        watchOut: 'Pressing hard on layer 1 seals the paper so later colors slide off.',
      },
      {
        name: 'Optical complementary shading',
        howTo: 'Shade warm colors (like peach/rose) using tiny light layers of their cool complement (soft blue/violet/sage) instead of black.',
        bestFor: 'Vibrant lifelike shadows that glow instead of going muddy.',
        watchOut: 'Using black straight out of the box kills sunlit color energy.',
      },
      {
        name: 'Burnishing (final layer)',
        howTo: 'Once all base hues are built up, press firmly with a light hue, white, or colorless blender to melt pigment smoothly.',
        bestFor: 'Silky petals, glossy ceramic highlights, and rich blended skies.',
        watchOut: 'Save burnishing strictly for the very end — you cannot add fine lines smoothly after.',
      },
      {
        name: 'Mixed wash underpainting',
        howTo: 'Lay a light watercolor or gouache base first, let it dry fully, then sculpt crisp details on top in colored pencil.',
        bestFor: 'Cutting coverage time in half while keeping vibrant hand-drawn charm.',
        watchOut: 'Make sure watercolor paper dries bone-dry so tips don’t tear fibers.',
      },
    ],
    pitfalls: [
      {
        symptom: 'Grainy patchy streaks that won’t deepen.',
        fix: 'Use a sharper tip and build 4 gentle crisscross layers rather than scrubbing hard once.',
      },
      {
        symptom: 'Waxy cloudy bloom on dark wax pencils.',
        fix: 'Buff gently with a clean soft dry tissue after completion to restore velvety saturation.',
      },
      {
        symptom: 'Endless hours spent filling backgrounds.',
        fix: 'Lay a quick pastel, watercolor, or gouache wash behind your subject first and use pencil for focal magic.',
      },
    ],
    starterExercise: {
      title: 'Optical glow fruit or petal swatch',
      instructions:
        'Pick one apple, leaf, or flower. Build its shadow using tiny light circles of violet or muted blue before layering warm rose or gold on top.',
      constraint: 'No black pencil allowed anywhere on the page.',
      minutes: 25,
    },
  },
];
