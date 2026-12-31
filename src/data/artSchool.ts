import type { ArtSchoolGuide, VibeTag } from '../types';

export const ART_SCHOOL_GUIDES: Record<VibeTag, ArtSchoolGuide> = {
  Cozy: {
    summary:
      'Cozy art works through contrast of warmth and shelter — tiny glowing spaces framed by quiet shadows and gentle, lived-in clutter.',
    breakdown: {
      shapes: 'Soften sharp corners into rounded cushions, sagging roofs, and plump silhouettes that feel safe to touch.',
      colors: 'Lean on warm honey, terracotta, and lamplight ochre grounded by cool muted slate or dusk blue in the edges.',
      lineWeight: 'Use slightly wobbly, relaxed outlines — keep thicker lines only where objects rest on tables or floors.',
    },
    drill: 'Draw one warm mug or lamp surrounded by dark cool shading, leaving the steam and rim edge bright and soft.',
    artists: [
      {
        name: 'Tove Jansson',
        discipline: 'Ink & illustration',
        notice: 'How dense black cross-hatching around a room makes one tiny table lamp feel impossibly warm.',
      },
      {
        name: 'Beatrix Potter',
        discipline: 'Watercolor & ink',
        notice: 'Her tiny lived-in details — crooked teapots, folded aprons, and soft desaturated greens.',
      },
      {
        name: 'Mary Blair',
        discipline: 'Gouache & concept art',
        notice: 'Playful geometric coziness using confident flat warm colors nestled right against cool purples.',
      },
    ],
    suppliesByTool: {
      pencil: 'A soft 2B or 4B pencil on slightly textured cream paper for gentle velvety shading.',
      digital: 'A lightly textured dry gouache or chalk brush with subtle paper grain overlay at low opacity.',
      paint: 'Warm yellow ochre + burnt sienna paired with one cool slate blue wash for cozy shadows.',
      nearby: 'A regular ballpoint pen for soft cross-hatched shadows + a single warm highlighter glow.',
    },
    book: {
      title: 'Color and Light',
      author: 'James Gurney',
      why: 'The clearest guide to making artificial lamps and warm interiors glow believably against cool shade.',
    },
  },
  Observational: {
    summary:
      'Observational drawing trains your eyes to record what is actually in front of you — imperfections, awkward angles, and quiet honesty.',
    breakdown: {
      shapes: 'Look for the real negative space between objects before naming what the object is.',
      colors: 'Muted, everyday hues — let subtle shifts between cool daylight and warm bounce light carry the realism.',
      lineWeight: 'Vary line pressure naturally: crisp and firm on shadow sides, light or broken where light hits directly.',
    },
    drill: 'Spend 5 minutes drawing only the empty gap shapes around a cup, spoon, or pair of scissors without looking at outlines.',
    artists: [
      {
        name: 'Giorgio Morandi',
        discipline: 'Oil & etching',
        notice: 'How humble bottles and bowls become hypnotic just through quiet spacing and soft chalky tonal shifts.',
      },
      {
        name: 'David Hockney',
        discipline: 'Line drawing & iPad',
        notice: 'His unapologetic, fearless continuous lines that capture posture and lived-in rooms without polishing.',
      },
      {
        name: 'Edward Hopper',
        discipline: 'Oil & watercolor',
        notice: 'The calm precision of ordinary light rectangles landing across floorboards, curtains, and walls.',
      },
    ],
    suppliesByTool: {
      pencil: 'An HB–2B graphite pencil held loosely near the back so you measure big angles first.',
      digital: 'Turn off stabilizing completely and draw on one layer using a simple round graphite brush.',
      paint: 'A tiny limited palette (warm red, yellow, cool blue, white) so you mix honest muted greys.',
      nearby: 'A fineliner or ballpoint pen — no erasing forces sharper observation right away.',
    },
    book: {
      title: 'Keys to Drawing',
      author: 'Bert Dodson',
      why: 'Practical, encouraging everyday exercises that teach your eyes to measure angles, edges, and values effortlessly.',
    },
  },
  Moody: {
    summary:
      'Moody art simplifies the world into big calm pools of shadow so a single sliver of light or color does all the storytelling.',
    breakdown: {
      shapes: 'Merge small dark details into unified silhouette masses — resist outlining every brick or leaf inside shadow.',
      colors: 'Limit 80% of the page to cool dusky blues, deep plum, or charcoal, saving one muted warm note for the focal point.',
      lineWeight: 'Heavy confident ink edges inside shadow areas; let lit edges vanish softly into the light.',
    },
    drill: 'Block a simple street corner or room using only 3 tones: deep dark (60%), calm midtone (30%), and one bright highlight (10%).',
    artists: [
      {
        name: 'Alberto Mielgo',
        discipline: 'Digital painting & direction',
        notice: 'How bold abstract dark masses and electric wet reflections turn rainy city frames instantly cinematic.',
      },
      {
        name: 'John Atkinson Grimshaw',
        discipline: 'Oil painting',
        notice: 'Glowing misty streetlamps melting outward into deep wet silhouettes along empty roads.',
      },
      {
        name: 'Mike Mignola',
        discipline: 'Ink & comic art',
        notice: 'Unmatched economy — entire rooms disappear into pure black ink shapes so one lit figure steals the frame.',
      },
    ],
    suppliesByTool: {
      pencil: 'Charcoal stick or 6B graphite laid flat on its side for quick, rich dark shadow fields.',
      digital: 'Start on a mid-dark slate background and paint light shapes upward instead of adding dark on white.',
      paint: 'Indigo or Payne’s grey mixed with burnt umber for lush shadows that never look flat or muddy.',
      nearby: 'A thick black marker + one ballpoint pen — fill whole shadow zones solid black without hesitating.',
    },
    book: {
      title: 'Framed Ink',
      author: 'Marcos Mateu-Mestre',
      why: 'A masterclass in cinematic shadow grouping, mood, and leading the viewer’s eye with stark black-and-white values.',
    },
  },
  Whimsical: {
    summary:
      'Whimsical style lives in playful exaggeration — tilt the roofs, stretch the legs, shrink the head, and treat rules like polite suggestions.',
    breakdown: {
      shapes: 'Push asymmetry: pair tiny skinny elements right beside oversized chunky ones for instant personality.',
      colors: 'Slightly off-kilter cheerful harmony — coral with muted teal, mustard ochre with dusty lavender.',
      lineWeight: 'Bouncy, tapered lines that wobble and smile instead of staying stiff and ruler-straight.',
    },
    drill: 'Take one ordinary object on your desk and draw it three times: extra tall and skinny, extra wide and squished, and leaning curiously.',
    artists: [
      {
        name: 'Quentin Blake',
        discipline: 'Dip pen & watercolor',
        notice: 'His electric, scrawly ink energy — loose color washes intentionally spill right outside the wiggly lines.',
      },
      {
        name: 'Carson Ellis',
        discipline: 'Gouache & ink',
        notice: 'Charming imperfect proportion, tiny invented patterns on clothes, and hand-painted storybook humor.',
      },
      {
        name: 'Oliver Jeffers',
        discipline: 'Mixed media & ink',
        notice: 'How disarmingly simple shapes carry huge emotional warmth and dry visual wit.',
      },
    ],
    suppliesByTool: {
      pencil: 'Colored pencils layered gently over loose graphite so lines feel bouncy and unhurried.',
      digital: 'A jittery ink brush paired with slightly offset flat color fills on a layer underneath.',
      paint: 'Gouache or loose watercolor washes dropped slightly outside your pencil lines on purpose.',
      nearby: 'Whatever pen feels fastest — speed creates charm and stops stiff over-correcting.',
    },
    book: {
      title: 'Everyday Matters',
      author: 'Danny Gregory',
      why: 'Joyful, zero-pretension encouragement for loose, personality-filled daily sketchbook drawing.',
    },
  },
  Minimal: {
    summary:
      'Minimal work says more by removing half the clutter — every remaining shape, color, and empty gap pulls its weight.',
    breakdown: {
      shapes: 'Simplify complex subjects down to 3–5 bold, unmistakable geometric silhouettes.',
      colors: 'Stick strictly to 2 colors plus raw paper white. Treat blank paper as your most important color.',
      lineWeight: 'Either one crisp uniform monoline or zero outlines at all — pure clean color edges.',
    },
    drill: 'Draw a subject you already sketched once, but force yourself to remove half of the lines and keep only what still reads from across the room.',
    artists: [
      {
        name: 'Henri Matisse',
        discipline: 'Paper cutouts & gouache',
        notice: 'How boldly pared-down organic shapes feel joyous and alive with zero shading or outlines.',
      },
      {
        name: 'Malika Favre',
        discipline: 'Vector & editorial art',
        notice: 'Razor-sharp positive/negative space where the viewer’s brain effortlessly fills in the missing edges.',
      },
      {
        name: 'Charley Harper',
        discipline: 'Silkscreen & illustration',
        notice: 'Nature distilled to playful crisp triangles, circles, and flat joyful blocks of color.',
      },
    ],
    suppliesByTool: {
      pencil: 'One mechanical pencil or flat carpenter pencil focusing on crisp clean edges and generous white space.',
      digital: 'The lasso fill tool with zero soft brushes — force clean bold silhouettes first.',
      paint: 'Opaque gouache or flat acrylic markers layered cleanly in 2–3 unblended tones.',
      nearby: 'A single black pen plus one highlighter or scrap paper collage shapes.',
    },
    book: {
      title: 'Picture This: How Pictures Work',
      author: 'Molly Bang',
      why: 'Shows how simple triangles, circles, and blank space trigger powerful emotion — a classic 1-hour read.',
    },
  },
  Dramatic: {
    summary:
      'Dramatic style leans on tension: extreme light against dark, bold diagonal tilts, and fearless cropping that puts the viewer right in the scene.',
    breakdown: {
      shapes: 'Aim for long sweeping diagonals and sharp wedge-shaped cast shadows slicing right across the frame.',
      colors: 'High contrast between cool shadows and crisp bright focal lights — keep saturation restrained everywhere else.',
      lineWeight: 'Bold, tapered brush strokes along deep shadow edges that thin to whispers in the glare.',
    },
    drill: 'Draw a single cup or hand lit from one extreme side lamp, exaggerating the shadow shape until it fills more than half the box.',
    artists: [
      {
        name: 'Caravaggio',
        discipline: 'Oil painting',
        notice: 'One ruthless spotlight emerging out of pitch darkness so every bright ridge feels electric.',
      },
      {
        name: 'Frank Miller',
        discipline: 'Brush ink & comics',
        notice: 'Unapologetic diagonal rain streaks and stark black-and-white silhouettes that read instantly.',
      },
      {
        name: 'Syd Mead',
        discipline: 'Gouache & design',
        notice: 'Confident low-angle horizon lines that make ordinary rooms and vehicles feel towering and cinematic.',
      },
    ],
    suppliesByTool: {
      pencil: 'A chunky 4B–8B pencil or compressed charcoal paired with a kneaded eraser to carve bright light beams.',
      digital: 'A hard chisel brush and pure high-contrast value blocks — check your drawing in black and white often.',
      paint: 'Ink + brush pen over toned paper, reserving opaque white gouache only for the brightest edges.',
      nearby: 'A bold marker for massive solid shadow shapes and a thin pen for crisp edge highlights.',
    },
    book: {
      title: 'Framed Ink',
      author: 'Marcos Mateu-Mestre',
      why: 'Breaks down visual tension, low angles, and high-contrast shadow staging in clear, drawable panels.',
    },
  },
  Loose: {
    summary:
      'Loose art captures energy before perfection kills it — visible construction lines, breathing edges, and confident first guesses.',
    breakdown: {
      shapes: 'Prioritize the big flowing curve of motion (the line of action) over accurate details.',
      colors: 'Let brushstrokes sit slightly unblended next to each other so the viewer’s eye mixes them actively.',
      lineWeight: 'Vary speed! Fast swooping curves mixed with tiny paused accents at joints or overlap points.',
    },
    drill: 'Set a 90-second limit and draw an object or pose three times side by side without lifting your pen more than twice.',
    artists: [
      {
        name: 'Egon Schiele',
        discipline: 'Contour ink & gouache',
        notice: 'Raw, fearless nervous linework that feels alive because he refuses to smooth away awkward angles.',
      },
      {
        name: 'Felix Scheinberger',
        discipline: 'Ink & watercolor',
        notice: 'Playful attitude and vibrant splashes dropped fearlessly across quick, crooked sketch lines.',
      },
      {
        name: 'John Singer Sargent',
        discipline: 'Watercolor & oil',
        notice: 'One crisp confident stroke defining an entire sleeve or shadow fold — then stopping before overworking.',
      },
    ],
    suppliesByTool: {
      pencil: 'A thick dull graphite stick — dull tips physically stop you from obsessing over tiny details.',
      digital: 'Use a large brush (20–40px) and zoom out so you draw with your whole wrist, not tiny pixel nudges.',
      paint: 'Switch one size larger than the brush you think you need — want looser ink lines? Try a brush pen!',
      nearby: 'A fountain pen or smooth gel pen — glide quickly and leave every stray line visible.',
    },
    book: {
      title: 'Urban Watercolor Sketching',
      author: 'Felix Scheinberger',
      why: 'Celebrates fearless loose brush-pen lines, accidental splashes, and breaking free from tidy perfectionism.',
    },
  },
  Nature: {
    summary:
      'Nature drawing thrives on rhythm and overlap — organic curves, clustered shapes, and soft gradients from foreground leaves to misty distance.',
    breakdown: {
      shapes: 'Group leaves and petals into big simple cloud clusters first; add just a few crisp silhouette leaves along the edges.',
      colors: 'Avoid neon tube greens — mix warm ochre, dusty olive, muted blue-green, and soft earthy browns.',
      lineWeight: 'Delicate branching lines that taper steadily thicker toward trunks, stems, and shaded undersides.',
    },
    drill: 'Pick one leafy stem or flower and draw its main curving spine first, then tuck overlapping leaves behind and in front.',
    artists: [
      {
        name: 'Hokusai',
        discipline: 'Woodblock & ink',
        notice: 'Living curved rhythm in water, clouds, and twisting pine branches built from crisp curling contours.',
      },
      {
        name: 'Hiroshi Yoshida',
        discipline: 'Woodblock prints',
        notice: 'Peaceful layered color depth showing how distant trees cool and pale into misty air.',
      },
      {
        name: 'Beatrix Potter',
        discipline: 'Watercolor & graphite',
        notice: 'Quiet scientific affection for moss, mushrooms, roots, and curled ferns painted with gentle washes.',
      },
    ],
    suppliesByTool: {
      pencil: 'HB for light stem mapping + 2B for crisp curled leaf edges and mossy root crevices.',
      digital: 'Soft textured rake or watercolor brushes with low-opacity layered greens and earthy browns.',
      paint: 'Sap green or olive mixed with burnt sienna and ultramarine blue for believable natural variety.',
      nearby: 'A smooth pen for continuous winding contour sketches of plants right outside or on your windowsill.',
    },
    book: {
      title: 'The Joy of Botanical Drawing',
      author: 'Wendy Hollender',
      why: 'Breaks intimidating organic plants and flowers down into calm, approachable step-by-step simple shapes.',
    },
  },
  Urban: {
    summary:
      'Urban art celebrates rhythm, perspective, and human clutter — wires, awnings, crooked signs, wet reflections, and warm window squares.',
    breakdown: {
      shapes: 'Anchor big boxy planes first (roofline, corner edge, curb), then sprinkle tiny signs, windows, and people for scale.',
      colors: 'Neutral concrete, brick, and asphalt warmed up by punchy pops of storefront awnings, taxis, or signage.',
      lineWeight: 'Crisp confident architectural strokes with playful slight wobble — skip the ruler unless you love sterile drafts.',
    },
    drill: 'Frame one street corner or storefront using 5 big slanted rectangles, then drop one tiny standing figure to reveal the scale.',
    artists: [
      {
        name: 'Gabriel Campanario',
        discipline: 'Urban sketching',
        notice: 'Honest fast ink lines capturing whole city blocks without getting bogged down in every single window.',
      },
      {
        name: 'Mike Daikubara',
        discipline: 'Markers & ink',
        notice: 'Laying down bold watercolor or marker washes *first*, then dropping expressive loose ink lines right on top.',
      },
      {
        name: 'Moebius (Jean Giraud)',
        discipline: 'Ink & sci-fi illustration',
        notice: 'Clean economical line hatching that makes towering concrete facades feel airy, crisp, and effortless.',
      },
    ],
    suppliesByTool: {
      pencil: '2B pencil for quick eye-level horizon checks, then crisp confident diagonal hatches for building shade.',
      digital: 'Flat architectural color blocks first, followed by a crisp tapered ink line layer set slightly loose.',
      paint: 'Waterproof ink pen + pocket travel watercolors or alcohol markers for bold quick shadow slabs.',
      nearby: 'A pocket fineliner or ballpoint pen — urban sketching was born on scraps of paper at bus stops.',
    },
    book: {
      title: 'Color First, Ink Later',
      author: 'Mike Daikubara',
      why: 'A super freeing trick for urban art: paint playful color shapes first so your ink lines stay relaxed and un-stiff.',
    },
  },
  Atmospheric: {
    summary:
      'Atmospheric art is all about air and distance — letting far-off forms melt softly into mist while one nearby detail stays quietly sharp.',
    breakdown: {
      shapes: 'Stack 3–4 flat overlapping depth layers (foreground, midground, distance) separated by soft haze.',
      colors: 'Shift distant shapes lighter, cooler, and less saturated while keeping richer darks right near the viewer.',
      lineWeight: 'Soft lost edges in the background; save your crispest lines and darkest dots for one close anchor.',
    },
    drill: 'Paint or shade 3 overlapping hills or rooftops where each back layer is half as dark and slightly cooler than the one in front.',
    artists: [
      {
        name: 'J.M.W. Turner',
        discipline: 'Oil & watercolor',
        notice: 'How edges literally dissolve into glowing mist, sea spray, and diffused sunlight without crisp outlines.',
      },
      {
        name: 'Kazuo Oga',
        discipline: 'Gouache backgrounds',
        notice: 'Quiet luminous air between tree trunks, damp paths, and drifting clouds painted with soft restraint.',
      },
      {
        name: 'Whistler (James McNeill Whistler)',
        discipline: 'Oil painting',
        notice: 'Nocturnal blue-grey harmonies where almost everything whispers and only distant lamps twinkle.',
      },
    ],
    suppliesByTool: {
      pencil: 'Soft graphite blended smoothly with a folded tissue, lifting mist back out with a kneaded eraser.',
      digital: 'Soft low-opacity airbrush mist layers tucked gently between flat grouped foreground/background silhouettes.',
      paint: 'Wet-on-wet transparent watercolor washes tilted lightly so colors bleed softly without hard borders.',
      nearby: 'Layered light cross-hatching for distance vs. dense dark hatching only in the nearest corner.',
    },
    book: {
      title: 'Interaction of Color',
      author: 'Josef Albers',
      why: 'Unlocks how neighboring muted hues create luminous fog, glow, and unexpected depth on flat paper.',
    },
  },
};
