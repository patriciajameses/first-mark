import type { VibeTag } from '../types';

export type FundamentalId =
  | 'line'
  | 'shape'
  | 'form'
  | 'value'
  | 'color'
  | 'perspective'
  | 'composition'
  | 'figure'
  | 'edges';

export interface FundamentalConcept {
  name: string;
  explanation: string;
}

export interface FundamentalMistake {
  mistake: string;
  fix: string;
}

export interface FundamentalDrill {
  id: string;
  level: 'Beginner' | 'Building' | 'Stretch';
  minutes: 5 | 10 | 25;
  title: string;
  instructions: string;
  promptText: string;
  constraint: string;
  vibe: VibeTag;
}

export interface ArtFundamental {
  id: FundamentalId;
  order: number;
  title: string;
  shortTitle: string;
  tagline: string;
  overview: string;
  keyConcepts: FundamentalConcept[];
  commonMistakes: FundamentalMistake[];
  drills: FundamentalDrill[];
  selfCheck: string[];
  recommendedBook: { title: string; author: string };
  videoSearch: { label: string; query: string };
}

export const ART_FUNDAMENTALS: ArtFundamental[] = [
  {
    id: 'line',
    order: 1,
    title: 'Line & mark-making',
    shortTitle: 'Line',
    tagline: 'Confidence, weight, and expressive economy',
    overview:
      'Line is your drawing handwriting. Strong lines rarely come from slow careful tracing — they come from drawing from the shoulder or elbow, deciding where a stroke starts and ends, and varying weight so lines describe light, overlap, and energy.',
    keyConcepts: [
      {
        name: 'Line weight hierarchy',
        explanation:
          'Use heavier, darker strokes on shadow sides, undersides, and foreground overlaps. Keep lit edges and distant shapes thin, broken, or wispy.',
      },
      {
        name: 'Ghosting before drawing',
        explanation:
          'Hover your pen over the path 2–3 times before touching the page. That short rehearsal lets your arm memorize the curve so the real line lands cleanly.',
      },
      {
        name: 'Tapered vs. hairy lines',
        explanation:
          'Replace ten short "chicken-scratch" dashes with one continuous confident stroke. Even a slightly crooked single line feels ten times more assured.',
      },
      {
        name: 'Directional hatching',
        explanation:
          'Wrap hatching strokes along the surface curve (cross-contour) instead of flat parallel scribbles — your shading instantly turns 3D.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Every outline has the exact same thickness.',
        fix: 'Thicken the edge facing away from the light and any overlap closest to the viewer.',
      },
      {
        mistake: 'Drawing tightly from the fingers only.',
        fix: 'Grip slightly farther back on the pencil and glide from your elbow or shoulder for longer curves.',
      },
      {
        mistake: 'Over-correcting a slightly off line immediately.',
        fix: 'Leave the first mark as light texture and place your confident correction right beside it.',
      },
    ],
    drills: [
      {
        id: 'line-1',
        level: 'Beginner',
        minutes: 5,
        title: 'Point-to-point ghosted lines',
        instructions:
          'Place 10 pairs of dots across a page. Ghost between each pair twice, then connect them in one crisp, fast stroke. Repeat with gentle S-curves.',
        promptText: 'Fill half a page connecting dot pairs with single confident ghosted lines and S-curves',
        constraint: 'Draw from your elbow — zero chicken-scratch strokes',
        vibe: 'Minimal',
      },
      {
        id: 'line-2',
        level: 'Building',
        minutes: 10,
        title: '3-weight contour mug',
        instructions:
          'Draw one nearby mug using three deliberate weights: thin on the lit rim, medium around the body, and bold along the bottom base and handle overlap.',
        promptText: 'Draw your nearest mug using strictly three deliberate line weights (thin, medium, bold)',
        constraint: 'Thickest line only where shadows gather or planes overlap',
        vibe: 'Observational',
      },
      {
        id: 'line-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Curved cross-hatching spheres',
        instructions:
          'Sketch 4 simple objects (apple, bottle, pillow, hand). Shade each using hatching lines that curve around its volume instead of straight diagonal stripes.',
        promptText: 'Shade 4 simple everyday objects using curved hatching that wraps around their 3D surface',
        constraint: 'Keep all hatch spacing even — darken shadows by adding a second angled pass',
        vibe: 'Loose',
      },
    ],
    selfCheck: [
      'Can you tell which parts are in front just from line thickness?',
      'Are your curves single continuous strokes instead of sketchy dashes?',
      'Did you leave light-struck edges quieter than shadow edges?',
    ],
    recommendedBook: { title: 'Rendering in Pen and Ink', author: 'Arthur L. Guptill' },
    videoSearch: { label: 'Alphonso Dunn line weight & shading', query: 'Alphonso Dunn line weight pen and ink' },
  },
  {
    id: 'shape',
    order: 2,
    title: 'Shape & silhouette',
    shortTitle: 'Shape',
    tagline: 'Big readable ideas before a single detail',
    overview:
      'Every complex drawing succeeds or fails as a flat 2D shape. When the outer silhouette and internal big-medium-small proportions read clearly at thumbnail size, adding detail later feels effortless instead of stressful.',
    keyConcepts: [
      {
        name: 'Big, medium, small',
        explanation:
          'Avoid making every shape the same size. Aim for one dominant big shape (60–70%), a few medium accents, and tiny punctuation details.',
      },
      {
        name: 'Silhouette readability',
        explanation:
          'Imagine filling your whole subject solid black. Does the pose, mood, and story still read instantly from across the room?',
      },
      {
        name: 'Straight vs. curve contrast',
        explanation:
          'Pair a taut straight edge opposite a soft curving edge (often called CSI: curve, straight, S-curve). All-curved drawings feel mushy; all-straight feels stiff.',
      },
      {
        name: 'Negative space',
        explanation:
          'The empty air shapes between limbs, chair legs, and leaves are just as drawable as the object — and easier for your brain to judge accurately.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Jumping straight into tiny eyelashes, brick patterns, or leaf veins.',
        fix: 'Spend the first 25% of your session exclusively on big outer shapes and thumbnails.',
      },
      {
        mistake: 'Drawing everything with repetitive equal-sized blobs.',
        fix: 'Merge small adjacent parts into one big quiet shape, then break just one edge for rhythm.',
      },
      {
        mistake: 'Tucking arms or props flat against the torso silhouette.',
        fix: 'Let limbs, branches, or handles break cleanly outward into empty air for clarity.',
      },
    ],
    drills: [
      {
        id: 'shape-1',
        level: 'Beginner',
        minutes: 5,
        title: '5-shape object distillation',
        instructions:
          'Pick a lamp, teapot, or shoe. Rebuild it using only flat solid circles, rectangles, and triangles — no shading, no tiny trim.',
        promptText: 'Distill a lamp, shoe, or teapot down to 5 flat geometric shapes',
        constraint: 'Zero interior details — only outer readable shapes',
        vibe: 'Minimal',
      },
      {
        id: 'shape-2',
        level: 'Building',
        minutes: 10,
        title: 'Black-fill silhouette lineup',
        instructions:
          'Design 4 quick props, birds, or character silhouettes filled solid dark. Vary tall/wide proportions and make sure every one reads unmistakably.',
        promptText: 'Draw 4 solid-black character or prop silhouettes with distinct big-medium-small rhythm',
        constraint: 'Fill completely solid — let only the outer contour communicate story',
        vibe: 'Loose',
      },
      {
        id: 'shape-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Negative-space botanical or chair',
        instructions:
          'Place a houseplant or wooden chair against a bright wall. Outline and shade ONLY the trapped empty spaces between branches or rungs until the object emerges.',
        promptText: 'Draw a houseplant or chair solely by mapping the negative air shapes trapped around it',
        constraint: 'Never draw the subject’s contour directly — build it from the gaps',
        vibe: 'Observational',
      },
    ],
    selfCheck: [
      'Does the silhouette still read clearly when you squint or hold it at arm’s length?',
      'Is there one clear dominant big shape paired with smaller accents?',
      'Did you balance straight structural edges against lively curves?',
    ],
    recommendedBook: { title: 'Picture This: How Pictures Work', author: 'Molly Bang' },
    videoSearch: { label: 'Sinix Design big medium small shapes', query: 'Sinix Design shape design big medium small' },
  },
  {
    id: 'form',
    order: 3,
    title: 'Form & 3D construction',
    shortTitle: 'Form',
    tagline: 'Turning flat 2D shapes into solid volume',
    overview:
      'Form is the illusion that a drawing has weight, thickness, and depth you could pick up. Almost everything — from heads and hands to teapots and trees — breaks down into four friendly building blocks: sphere, box, cylinder, and cone.',
    keyConcepts: [
      {
        name: 'The 4 basic primitives',
        explanation:
          'Boxes teach plane direction and perspective. Cylinders build limbs, bottles, and branches. Spheres model skulls, fruit, and shoulders. Cones anchor tapers and noses.',
      },
      {
        name: 'Cross-contour lines',
        explanation:
          'Imaginary rubber bands wrapped around a form reveal whether a surface bulges toward you, tilts away, or curves underneath.',
      },
      {
        name: 'Overlapping & foreshortening',
        explanation:
          'A curved T-junction line where one form tucks behind another instantly establishes depth. Compress length sharply when a form points straight at the viewer.',
      },
      {
        name: 'Plane changes',
        explanation:
          'Thinking in flat angled facets (top, side, front, bottom) tells you immediately where light will brighten and where shadow will turn.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Drawing flat curved "U" handles or sleeves with no wrap-around.',
        fix: 'Draw the hidden back ellipses faintly so every cylinder sits cleanly in 3D space.',
      },
      {
        mistake: 'Flattening a tilted box into a symmetrical diamond.',
        fix: 'Let the three visible side planes tilt gently back toward consistent horizon directions.',
      },
      {
        mistake: 'Shading randomly without knowing which plane faces the light.',
        fix: 'Draw a tiny light-source arrow in the corner and label top, side, and underside planes first.',
      },
    ],
    drills: [
      {
        id: 'form-1',
        level: 'Beginner',
        minutes: 5,
        title: 'Organic ribbon & cylinder twists',
        instructions:
          'Draw 5 bent cylinders (like pasta tubes or curled fingers) with wrap-around ellipse rings showing which end faces toward you.',
        promptText: 'Draw 5 bending tubes or sausages wrapped with cross-contour rings showing direction',
        constraint: 'Draw faint "through-lines" for the hidden back curves',
        vibe: 'Observational',
      },
      {
        id: 'form-2',
        level: 'Building',
        minutes: 10,
        title: 'Rotated box family',
        instructions:
          'Draw one simple cereal box or book rotated from 4 different angles — above, eye level, below, and steeply tilted — keeping parallel edges softly converging.',
        promptText: 'Sketch one box or book rotated into 4 completely different angles in space',
        constraint: 'Keep opposite parallel edges tilting calmly toward each other',
        vibe: 'Minimal',
      },
      {
        id: 'form-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Household object construction',
        instructions:
          'Break a kettle, sneaker, or vintage camera into simple transparent primitives first (boxes, cylinders, spheres) before adding the final contour line.',
        promptText: 'Construct a kettle, sneaker, or camera from transparent 3D boxes and cylinders first',
        constraint: 'Keep all construction lines faintly visible inside the final sketch',
        vibe: 'Urban',
      },
    ],
    selfCheck: [
      'Can you clearly point to the top plane, front plane, and side plane of each form?',
      'Do curved wrap-around lines match the ellipse angle of the top and bottom?',
      'Do overlapping forms sit cleanly in front/behind each other without floating?',
    ],
    recommendedBook: { title: 'Figure Drawing: Design and Invention', author: 'Michael Hampton' },
    videoSearch: { label: 'Proko 3D form & shading basics', query: 'Proko form shading sphere box cylinder' },
  },
  {
    id: 'value',
    order: 4,
    title: 'Value & light',
    shortTitle: 'Value',
    tagline: 'Lightness and darkness do 90% of the realism work',
    overview:
      'Value (how light or dark a tone is) carries more structural truth than color. If your value pattern reads cleanly in black and white, you can paint it in almost any wild color palette and it will still look believable and luminous.',
    keyConcepts: [
      {
        name: 'The 5-part lighting hierarchy',
        explanation:
          'Every lit form moves smoothly through: highlight → halftone (mid-light) → core shadow (darkest ridge on the form) → reflected bounce light → cast shadow (darkest right in the crevice / occlusion).',
      },
      {
        name: 'Never mix light and shadow values',
        explanation:
          'The darkest halftone on the lit side should almost always stay lighter than the brightest bounce light inside the shadow side. Keep the two families cleanly separated!',
      },
      {
        name: 'Value grouping (notan)',
        explanation:
          'Squint at your subject to merge similar darks into one calm pool and similar lights into another. Clear 2-value or 3-value structure beats busy speckled shading.',
      },
      {
        name: 'Ambient occlusion',
        explanation:
          'Where two surfaces nearly touch (under a mug base, inside folds, between lips), bounce light cannot squeeze in — place your crispest dark accents there.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Making reflected bounce light just as bright as the lit side.',
        fix: 'Keep bounce light subtly quiet so it still belongs unmistakably inside the shadow family.',
      },
      {
        mistake: 'Using only pale timid mid-greys with zero true darks.',
        fix: 'Anchor your darkest crevice right beside your lightest highlight to wake up the entire page.',
      },
      {
        mistake: 'Making every shadow outline equally hard and sharp.',
        fix: 'Keep cast shadows sharpest right where the object touches the surface, then soften them outward.',
      },
    ],
    drills: [
      {
        id: 'val-1',
        level: 'Beginner',
        minutes: 5,
        title: '5-step even value scale',
        instructions:
          'Draw 5 touching squares. Leave #1 pure paper white, push #5 as dark as your tool allows, and step smoothly across #2, #3, and #4 with even pressure.',
        promptText: 'Paint or shade a clean 5-step value scale from pure white to richest dark',
        constraint: 'Every step must feel evenly spaced with zero muddy blotches',
        vibe: 'Minimal',
      },
      {
        id: 'val-2',
        level: 'Building',
        minutes: 10,
        title: '2-value notan thumbnail',
        instructions:
          'Study a sunlit corner or photo using only PURE WHITE and PURE BLACK — decide boldly which midtones join the light side and which join the shadow.',
        promptText: 'Translate a window view or still life into strictly pure black and pure white (no grey)',
        constraint: 'No shading allowed — commit every midtone to either light or dark',
        vibe: 'Dramatic',
      },
      {
        id: 'val-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Single-egg lighting study',
        instructions:
          'Place one egg, lemon, or white mug beside one desk lamp. Render all 5 light parts cleanly: highlight, halftone, core shadow, quiet bounce light, and crisp-to-soft cast shadow.',
        promptText: 'Study one white egg or mug beside a single lamp, capturing all 5 light and shadow parts',
        constraint: 'Keep bounce light darker than the darkest halftone on the lit side',
        vibe: 'Observational',
      },
    ],
    selfCheck: [
      'When you squint, do light shapes and shadow shapes stay clearly separated?',
      'Is your core shadow slightly softer than the crisp cast shadow near the base?',
      'Does your drawing contain at least one confident dark anchor and one bright quiet light?',
    ],
    recommendedBook: { title: 'Color and Light', author: 'James Gurney' },
    videoSearch: { label: 'Proko shading & values explained', query: 'Proko how to shade light shadow core shadow' },
  },
  {
    id: 'color',
    order: 5,
    title: 'Color theory',
    shortTitle: 'Color',
    tagline: 'Hue, value, chroma, and calm harmony',
    overview:
      'Color feels mysterious until you split it into three simple sliders: Hue (which color), Value (light or dark), and Chroma (how bright or greyed). Great colorists save loud chroma for tiny focal sparks and let calm greys carry the atmosphere.',
    keyConcepts: [
      {
        name: 'Warm light = cool shadow',
        explanation:
          'Sunny golden daylight usually casts cool blue-violet shadows (filled by the open sky). Conversely, cool overcast light gently pairs with slightly warmer shadows.',
      },
      {
        name: 'The 60–30–10 balance',
        explanation:
          'Give 60% of the canvas to one dominant calm mood tone, 30% to a supporting contrast tone, and reserve 10% for your richest punchy accent.',
      },
      {
        name: 'Chroma restraint',
        explanation:
          'Saturated colors look ten times more luminous when surrounded by muted desaturated greys and browns — not competing against other neon colors.',
      },
      {
        name: 'Simultaneous contrast',
        explanation:
          'The exact same mid-grey looks cool next to bright orange and warm next to cool blue. Color is always relative to its neighbor!',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Adding pure black or white to every shade.',
        fix: 'Darken warm colors by leaning slightly cooler (e.g., ultramarine or burnt umber) instead of flat black.',
      },
      {
        mistake: 'Turning every single object up to 100% saturation.',
        fix: 'Mute the background and shadows so your focal point pops effortlessly without screaming.',
      },
      {
        mistake: 'Picking colors randomly instead of checking value first.',
        fix: 'Check whether your chosen accent actually contrasts in lightness against its neighbor.',
      },
    ],
    drills: [
      {
        id: 'col-1',
        level: 'Beginner',
        minutes: 5,
        title: 'Neutral grey mixing bridge',
        instructions:
          'Pick two opposite colors (like orange + blue or red + green). Mix 5 swatches transitioning smoothly across the center to create rich, living muted greys.',
        promptText: 'Mix a 5-swatch bridge between two complementary colors to discover rich muted greys',
        constraint: 'Use zero tube black — let opposites calm each other',
        vibe: 'Atmospheric',
      },
      {
        id: 'col-2',
        level: 'Building',
        minutes: 10,
        title: '3-color sunset or room',
        instructions:
          'Paint a small landscape or mug scene using strictly 60% muted dominant tone, 30% supporting color, and 10% vivid accent placed only at the focal point.',
        promptText: 'Paint a simple room corner or skyline using the 60–30–10 color balance rule',
        constraint: 'Keep your most saturated color inside one tiny 10% area',
        vibe: 'Cozy',
      },
      {
        id: 'col-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Same scene, two temperatures',
        instructions:
          'Sketch one tiny still life twice side by side: first bathed in warm golden lamp light (cool shadows), then in cool blue overcast dawn (slightly warmer shadows).',
        promptText: 'Paint the same simple still life twice: once in warm lamp light, once in cool overcast dawn',
        constraint: 'Reuse identical shapes — let only temperature shift the story',
        vibe: 'Moody',
      },
    ],
    selfCheck: [
      'Does your palette still have clear light/dark separation in grayscale?',
      'Are most of your colors calm and muted so the focal accent shines?',
      'Do your shadows shift slightly in temperature rather than turning muddy grey?',
    ],
    recommendedBook: { title: 'Interaction of Color', author: 'Josef Albers' },
    videoSearch: { label: 'Marco Bucci understanding color', query: 'Marco Bucci understanding color 10 minutes' },
  },
  {
    id: 'perspective',
    order: 6,
    title: 'Perspective & space',
    shortTitle: 'Perspective',
    tagline: 'Grounding worlds on an honest eye level',
    overview:
      'Perspective is simply how objects shrink and converge toward your eye height (the horizon line). Learn just three calm habits — find eye level, converge parallel edges gently, and layer overlap — and every room, mug, and street snaps into place.',
    keyConcepts: [
      {
        name: 'Horizon = your eye level',
        explanation:
          'Everything above your eyes tilts gently downward toward the horizon; everything below your eyes tilts upward. Placing the horizon low feels heroic; high feels intimate or vast.',
      },
      {
        name: '1-point, 2-point, 3-point',
        explanation:
          'Use 1-point when looking straight down a hallway or street. Use 2-point for angled corners and buildings. Add a 3rd point vertically only for towering or vertigo views.',
      },
      {
        name: 'Ellipses flatten near eye level',
        explanation:
          'A coffee mug rim looks razor-flat at your exact eye height, then opens wider and rounder the farther below or above your eyes it drops.',
      },
      {
        name: 'Atmospheric perspective',
        explanation:
          'Depth isn’t only lines! Distant shapes grow smaller, lighter, lower-contrast, cooler, and less detailed as air layers stack between you and the far edge.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forcing vanishing points too close together on the paper.',
        fix: 'Place vanishing points generously off the edges of the page for natural camera-like views.',
      },
      {
        mistake: 'Drawing mug bases flatter than the mug rim.',
        fix: 'Because the bottom sits lower below eye level, its ellipse curve must be slightly MORE open than the rim.',
      },
      {
        mistake: 'Letting vertical walls lean accidentally inward.',
        fix: 'Check verticals gently against the straight left/right edges of your sketchbook page.',
      },
    ],
    drills: [
      {
        id: 'per-1',
        level: 'Beginner',
        minutes: 5,
        title: 'Stacked ellipse tower',
        instructions:
          'Draw a vertical centerline with a horizontal eye-level mark. Place 7 flat ellipses down the pole: wafer-thin at eye level, opening steadily wider top and bottom.',
        promptText: 'Draw 7 stacked ellipses along a vertical line widening as they move away from eye level',
        constraint: 'Keep the middle ellipse right at eye level nearly flat',
        vibe: 'Minimal',
      },
      {
        id: 'per-2',
        level: 'Building',
        minutes: 10,
        title: '1-point cozy hallway or alley',
        instructions:
          'Pick one calm vanishing dot near the middle. Draw a doorway, ceiling/floor lines, and 2 windows or signs converging smoothly back toward that single dot.',
        promptText: 'Sketch a quiet hallway, bookstore aisle, or narrow alley in loose 1-point perspective',
        constraint: 'Zero ruler needed — eyeball straight lines calmly to one dot',
        vibe: 'Urban',
      },
      {
        id: 'per-3',
        level: 'Stretch',
        minutes: 25,
        title: '2-point corner café & mist',
        instructions:
          'Draw a street corner building angled toward you in 2-point perspective (vanishing points imagined far off-page), plus a paler background skyline fading behind it.',
        promptText: 'Draw an angled corner storefront in 2-point perspective with pale misty buildings behind',
        constraint: 'Drop contrast sharply on the distant block for effortless depth',
        vibe: 'Atmospheric',
      },
    ],
    selfCheck: [
      'Can you point to where your eye level sits in the scene?',
      'Do parallel edges going away converge gently rather than fanning outward?',
      'Are lower mug/cup bottoms slightly rounder than their rims?',
    ],
    recommendedBook: { title: 'The Urban Sketching Handbook: Understanding Perspective', author: 'Stephanie Bower' },
    videoSearch: { label: 'Stephanie Bower perspective sketching', query: 'Stephanie Bower understanding perspective sketching' },
  },
  {
    id: 'composition',
    order: 7,
    title: 'Composition & design',
    shortTitle: 'Composition',
    tagline: 'Directing the viewer’s eye with calm intent',
    overview:
      'Composition is how you arrange elements inside the frame rectangle so the viewer immediately knows where to look first, where to rest, and how the whole scene feels — calm, lonely, bustling, or monumental.',
    keyConcepts: [
      {
        name: 'Clear focal point',
        explanation:
          'Pick ONE star of the show. Pull eyes there using your sharpest edge, highest light/dark contrast, or richest color accent — keep everything else politely quieter.',
      },
      {
        name: 'Leading lines & framing',
        explanation:
          'Use roads, shadows, branches, handrails, or doorways to point gently inward toward your focal spot and keep the eye from sliding off the edge.',
      },
      {
        name: 'Watch out for tangents',
        explanation:
          'When two unrelated edges kiss awkwardly (a rooftop touching a character’s nose, a horizon slicing cleanly through eyes), the image flattens. Overlap clearly or separate clearly!',
      },
      {
        name: 'Quiet rest areas',
        explanation:
          'Busy detail everywhere creates visual noise. Give the eye generous breathing room (sky, blank wall, calm water) right around your focal area.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Centering the subject dead-flat with equal empty margins on all sides.',
        fix: 'Nudge the focal subject onto an off-center third line and let balance feel alive and deliberate.',
      },
      {
        mistake: 'Putting identical high contrast in every corner of the frame.',
        fix: 'Dial back contrast in corners and edges so only the hero zone grabs full attention.',
      },
      {
        mistake: 'Never drawing tiny planning thumbnails first.',
        fix: 'Sketch three 2-inch thumbnails in 3 minutes — moving trees or light takes seconds there, not hours later.',
      },
    ],
    drills: [
      {
        id: 'com-1',
        level: 'Beginner',
        minutes: 5,
        title: '3 tiny framing thumbnails',
        instructions:
          'Draw one subject (e.g., lighthouse, cat, mug) in three small rectangles: ultra-close crop, balanced off-center third, and distant vast scale.',
        promptText: 'Thumbnail the same subject three ways: tight close-up, off-center third, and tiny in vast space',
        constraint: 'Each box no bigger than two fingers tall — no fine detail',
        vibe: 'Minimal',
      },
      {
        id: 'com-2',
        level: 'Building',
        minutes: 10,
        title: 'Fix the tangent sketch',
        instructions:
          'Arrange 3 objects on your desk so one clearly overlaps in front of the second and the third rests slightly separated — zero kissing edges anywhere.',
        promptText: 'Compose 3 objects on a tabletop with strong clear overlaps and zero accidental kissing tangents',
        constraint: 'Place the horizon/table edge away from the exact middle of the frame',
        vibe: 'Observational',
      },
      {
        id: 'com-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Doorway frame & leading shadow',
        instructions:
          'Compose a quiet room or street scene framed through a window or doorway, using a diagonal floor shadow to pull the eye straight to one small lit focal object.',
        promptText: 'Frame a quiet scene through a doorway using a diagonal cast shadow leading to the focal point',
        constraint: 'Keep 40% of the frame calm low-detail rest space',
        vibe: 'Moody',
      },
    ],
    selfCheck: [
      'Does your eye land on the exact focal point within 1 second?',
      'Are there any awkward edges kissing or lining up by accident (tangents)?',
      'Did you leave calm empty rest areas to balance busy areas?',
    ],
    recommendedBook: { title: 'Framed Ink', author: 'Marcos Mateu-Mestre' },
    videoSearch: { label: 'Marco Bucci composition & visual flow', query: 'Marco Bucci composition drawing painting' },
  },
  {
    id: 'figure',
    order: 8,
    title: 'Proportion, anatomy & figure',
    shortTitle: 'Figure',
    tagline: 'Gesture first, landmarks second, details last',
    overview:
      'Figures come alive from rhythm and weight long before muscles or facial details. Capture the sweeping curve of energy (gesture), stack the ribcage and pelvis with natural tilt, and measure gently with your pencil rather than memorizing rigid charts.',
    keyConcepts: [
      {
        name: 'Line of action (gesture)',
        explanation:
          'One sweeping C- or S-curve running from head through spine to supporting foot captures the whole mood and movement of a pose in 5 seconds.',
      },
      {
        name: 'Ribcage & pelvis tilt',
        explanation:
          'Think of the torso as two chunky bean-like blocks. When shoulders tilt one way and hips tilt the opposite (contrapposto), standing poses immediately feel natural and human.',
      },
      {
        name: 'Sighting & plumb lines',
        explanation:
          'Drop an imaginary vertical line straight from the pit of the neck to see where weight rests on the feet — and compare head-heights softly rather than guessing.',
      },
      {
        name: 'Simple mitten & plane hands',
        explanation:
          'Group fingers into one sweeping wedge/mitten mass plus a thumb before splitting individual digits. Simplify faces into brow line, nose wedge, and eye socket planes.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Tracing slowly down the bumpy outer muscle contour.',
        fix: 'Capture the internal rhythm line first, then hang simple cylinders and masses around it.',
      },
      {
        mistake: 'Drawing stiff symmetrical shoulders and straight-on feet.',
        fix: 'Tilt shoulders slightly opposite hips and ground both feet firmly under the body’s center of gravity.',
      },
      {
        mistake: 'Making hands tiny and drawing every knuckle line harshly.',
        fix: 'A real hand covers almost the whole face from chin to hairline — keep lines gentle and grouped.',
      },
    ],
    drills: [
      {
        id: 'fig-1',
        level: 'Beginner',
        minutes: 5,
        title: '1-minute gesture sprint',
        instructions:
          'Draw 5 quick 1-minute poses (people walking, sitting, or your own stretched memory poses) using one flowing spine curve plus simple head/ribcage/pelvis ovals.',
        promptText: 'Draw 5 one-minute gesture poses capturing only the sweeping line of action and torso tilt',
        constraint: 'Never draw fingers, hair, or faces — pure energy and tilt',
        vibe: 'Loose',
      },
      {
        id: 'fig-2',
        level: 'Building',
        minutes: 10,
        title: 'Mitten-to-finger hand studies',
        instructions:
          'Pose your non-drawing hand 3 relaxed ways. Block the palm rectangle and grouped finger mitten first, then split the fingers softly.',
        promptText: 'Sketch 3 relaxed poses of your non-drawing hand starting with palm box and grouped mitten',
        constraint: 'Check finger knuckles along gentle curving arcs, never flat straight rows',
        vibe: 'Observational',
      },
      {
        id: 'fig-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Simple plane portrait study',
        instructions:
          'Sketch one tilted head using the center line, brow plane, nose wedge, and jaw block (Loomis-style sphere with sliced sides) lit calmly from one angle.',
        promptText: 'Construct one portrait head from simple tilted planes (sphere, center line, brow, nose wedge)',
        constraint: 'Block the eye socket shadow shape before drawing the eyeballs',
        vibe: 'Dramatic',
      },
    ],
    selfCheck: [
      'Does the pose look balanced over its supporting foot/seat?',
      'Do shoulders and hips tilt gently against each other instead of staying rigid?',
      'Did you group fingers/features into big simple masses before adding detail?',
    ],
    recommendedBook: { title: 'The Natural Way to Draw', author: 'Kimon Nicolaides' },
    videoSearch: { label: 'Proko gesture drawing tutorial', query: 'Proko how to draw gesture step by step' },
  },
  {
    id: 'edges',
    order: 9,
    title: 'Edges, texture & finish',
    shortTitle: 'Edges',
    tagline: 'Knowing where to sharpen and when to stop',
    overview:
      'Edge variety is what separates stiff beginner drawings from effortless painterly work. Soft and lost edges let the viewer’s imagination breathe, while a tiny handful of crisp hard edges lock focus right where it belongs.',
    keyConcepts: [
      {
        name: 'The 4 edge types',
        explanation:
          'Hard (razor-crisp, e.g., cast shadow base), Firm (tight turn), Soft (gentle round cylinder or cheek), and Lost (two equal tones melting invisibly together).',
      },
      {
        name: 'Implied texture',
        explanation:
          'Instead of drawing every single brick, strand of hair, or grass blade, suggest texture only along the transition between light and shadow — let the rest stay calm!',
      },
      {
        name: 'Focal sharpening',
        explanation:
          'Put your highest detail and sharpest edges near the focal point. Keep outer corners broader, looser, and quieter.',
      },
      {
        name: 'Stop at 85%',
        explanation:
          'Over-polishing squeezes life out of a drawing. Step back 6 feet before adding "one more tweak" — often the piece is already stronger left slightly raw.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Drawing every single hair, brick, and leaf with equal sharpness.',
        fix: 'Group 90% into calm silhouettes and render crisp texture only along the light-to-shadow break.',
      },
      {
        mistake: 'Smudging the entire drawing soft with a finger.',
        fix: 'Protect crisp hard edges on cast shadows and foreground overlaps so soft blends contrast cleanly.',
      },
      {
        mistake: 'Noodling endlessly past the energy peak.',
        fix: 'Use a timer and stop on the chime; critique what worked on the next page instead.',
      },
    ],
    drills: [
      {
        id: 'edg-1',
        level: 'Beginner',
        minutes: 5,
        title: '4-edge comparison strip',
        instructions:
          'Draw 4 touching rectangles transitioning from light to dark: razor Hard edge, slightly Firm edge, velvety Soft gradient, and invisible Lost edge.',
        promptText: 'Create a 4-panel practice strip showing a hard, firm, soft, and lost edge side by side',
        constraint: 'Make the lost edge truly vanish between two matched values',
        vibe: 'Atmospheric',
      },
      {
        id: 'edg-2',
        level: 'Building',
        minutes: 10,
        title: 'Implied-texture wall or tree',
        instructions:
          'Sketch a brick wall, fluffy cat, or leafy bush. Leave 70% completely calm smooth tone, and hint at texture ONLY right along the shadow-to-light break.',
        promptText: 'Draw a furry, mossy, or brick subject hinting at texture only along the shadow border',
        constraint: 'Resist filling every inch — trust the viewer’s eye to finish it',
        vibe: 'Nature',
      },
      {
        id: 'edg-3',
        level: 'Stretch',
        minutes: 25,
        title: 'Lost-and-found master copy',
        instructions:
          'Loosely paint or shade a simple quiet still life allowing the dark side of the object to melt completely into the dark background (lost edge), sharpening only the lit edge.',
        promptText: 'Study a simple still life where the shadow edge melts invisibly into the background',
        constraint: 'Stop the moment the timer chimes — leave unfinished brushwork alive',
        vibe: 'Moody',
      },
    ],
    selfCheck: [
      'Did you use at least one genuinely soft or lost edge alongside your sharp edges?',
      'Is texture focused near the focal point/shadow turn instead of stamped everywhere?',
      'Does the drawing still feel fresh instead of overworked?',
    ],
    recommendedBook: { title: 'Urban Watercolor Sketching', author: 'Felix Scheinberger' },
    videoSearch: { label: 'Marco Bucci lost & soft edges', query: 'Marco Bucci good edges painting' },
  },
];
