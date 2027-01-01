import type { ColorPalette } from '../types';

export interface DailyArtwork {
  id: string;
  title: string;
  artist: string;
  year: string;
  movement: string;
  museum: string;
  medium: string;
  story: string;
  whatToStudy: string;
  studyPrompt: string;
  studyConstraint: string;
  palette: ColorPalette;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    fact: string;
  };
  /** Optional Art Institute of Chicago Open Access search title for real CC0 image lookup */
  aicQuery?: string;
}

export const DAILY_ARTWORKS: DailyArtwork[] = [
  {
    id: 'starry-night',
    title: 'The Starry Night',
    artist: 'Vincent van Gogh',
    year: '1889',
    movement: 'Post-Impressionism',
    museum: 'Museum of Modern Art (MoMA), New York',
    medium: 'Oil on canvas',
    story:
      'Painted from the iron-barred window of Van Gogh’s room in Saint-Rémy-de-Provence just before sunrise. Instead of faithfully copying the quiet dark hills, he invented a swirling village steeple and turned air currents into visible rhythmic brushstrokes — emotion rendered as weather.',
    whatToStudy:
      'Notice how thick directional dashes carry your eye in one continuous wave from the dark vertical cypress up through the glowing yellow stars.',
    studyPrompt: 'Paint a night sky using thick repeating directional dashes that swirl around one bright light source',
    studyConstraint: 'Keep one tall dark foreground silhouette slicing straight across the sky',
    palette: { name: 'Saint-Rémy Night', colors: ['#263A63', '#E8C55A', '#1B2230'] },
    quiz: {
      question: 'From where did Van Gogh paint The Starry Night?',
      options: ['A Parisian rooftop café', 'His window in Saint-Rémy-de-Provence', 'A wheatfield in Arles at noon'],
      correctIndex: 1,
      fact: 'He painted it from his east-facing asylum window — combining real dawn light with an idealized Dutch-style steeple.',
    },
  },
  {
    id: 'great-wave',
    title: 'The Great Wave off Kanagawa',
    artist: 'Katsushika Hokusai',
    year: 'c. 1831',
    movement: 'Ukiyo-e',
    museum: 'Multiple collections (incl. Met, British Museum, AIC)',
    medium: 'Polychrome woodblock print',
    story:
      'Part of Hokusai’s series Thirty-Six Views of Mount Fuji, this iconic print famously combined newly imported European Prussian blue ink with centuries-old Japanese carving. Mount Fuji sits serene and tiny in the distance while giant claw-like foam curls right over fragile fishing boats.',
    whatToStudy:
      'Extreme scale contrast and sweeping fractal curves: a calm geometric triangle anchors wild roaring motion.',
    studyPrompt: 'Compose a scene pitting one tiny calm distant landmark against a giant sweeping foreground wave or cloud',
    studyConstraint: 'Use strictly Prussian blue, cream white, and one muted warm accent',
    palette: { name: 'Prussian Wave', colors: ['#23446B', '#EDE5D2', '#B9A483'] },
    quiz: {
      question: 'Which newly imported pigment helped give The Great Wave its deep iconic blue?',
      options: ['Ultramarine from lapis', 'Prussian blue', 'Cobalt turquoise'],
      correctIndex: 1,
      fact: 'Imported synthetic Prussian blue stayed vivid far longer than traditional indigo, transforming 19th-century ukiyo-e prints.',
    },
    aicQuery: 'Under the Wave off Kanagawa',
  },
  {
    id: 'nighthawks',
    title: 'Nighthawks',
    artist: 'Edward Hopper',
    year: '1942',
    movement: 'American Realism',
    museum: 'Art Institute of Chicago',
    medium: 'Oil on canvas',
    story:
      'Hopper stripped away street clutter until only one glowing curved diner corner remained. Notice there is no visible door leading outside — that tiny architectural choice quietly turns a casual midnight coffee into a timeless study of modern solitude.',
    whatToStudy:
      'Warm-versus-cool staging: fluorescent yellow-green interior light slices right across silent midnight teal streets.',
    studyPrompt: 'Draw a glowing corner café, diner, or laundromat viewed from across a silent dark street',
    studyConstraint: 'Frame the entire interior through wide glass panes with strong dark outer margins',
    palette: { name: 'Midnight Diner', colors: ['#D9C573', '#223338', '#8C4332'] },
    quiz: {
      question: 'What subtle detail makes the diner in Nighthawks feel slightly sealed off?',
      options: ['It has no stools', 'There is no visible door to the outside', 'The street has bright cars'],
      correctIndex: 1,
      fact: 'Hopper left out an exterior doorway, heightening the quiet sense of glass-walled isolation.',
    },
    aicQuery: 'Nighthawks Edward Hopper',
  },
  {
    id: 'sunday-grande-jatte',
    title: 'A Sunday on La Grande Jatte',
    artist: 'Georges Seurat',
    year: '1884–1886',
    movement: 'Pointillism / Neo-Impressionism',
    museum: 'Art Institute of Chicago',
    medium: 'Oil on canvas',
    story:
      'Seurat spent over two years assembling thousands of tiny pure color dots so the viewer’s eyes mix them optically from a few steps back. Calm vertical figures act like quiet chess pieces anchored along rhythmic sunlit-to-shaded bands of grass.',
    whatToStudy:
      'Optical color mixing and alternating horizontal bands of cool shadow and warm sunlight creating effortless depth.',
    studyPrompt: 'Sketch a quiet park scene using rhythmic alternating bands of warm sun and cool shadow across the grass',
    studyConstraint: 'Build shading with tiny side-by-side dots or dabs instead of smooth blended gradients',
    palette: { name: 'Grande Jatte', colors: ['#6E8457', '#4B5B78', '#E3C27A'] },
    quiz: {
      question: 'How are colors blended in Seurat’s Pointillist technique?',
      options: ['Mixed heavily with black before painting', 'By the viewer’s eye standing back from tiny pure dots', 'Applied with thick palette knives only'],
      correctIndex: 1,
      fact: 'Optical mixing keeps neighboring complementary dots luminous rather than turning muddy on the palette.',
    },
    aicQuery: 'A Sunday on La Grande Jatte',
  },
  {
    id: 'pearl-earring',
    title: 'Girl with a Pearl Earring',
    artist: 'Johannes Vermeer',
    year: 'c. 1665',
    movement: 'Dutch Golden Age',
    museum: 'Mauritshuis, The Hague',
    medium: 'Oil on canvas',
    story:
      'Not a traditional portrait, but a “tronie” — a study of an expressive head and fanciful costume. Look closely at the famous pearl: it isn’t outlined at all. Vermeer conjured the entire sphere from just two effortless luminous dabs of lead white paint.',
    whatToStudy:
      'Minimal economy: pure velvety black background, soft lost jaw edges, and one single bold highlight doing all the magic.',
    studyPrompt: 'Paint a simple glowing object or ear/cheek turn against pure dark shadow using minimal highlight dabs',
    studyConstraint: 'Zero hard outlines — let the object’s dark side melt into the background',
    palette: { name: 'Delft Gold', colors: ['#2C5282', '#D9B15F', '#151412'] },
    quiz: {
      question: 'How did Vermeer actually paint the famous glowing pearl?',
      options: ['Dozens of tiny etched lines', 'Two soft luminous strokes with no outline', 'Pure flat silver leaf'],
      correctIndex: 1,
      fact: 'From up close, the pearl is astonishingly simple — proof that accurate value placement beats tiny detail.',
    },
  },
  {
    id: 'bedroom-arles',
    title: 'The Bedroom',
    artist: 'Vincent van Gogh',
    year: '1888–1889',
    movement: 'Post-Impressionism',
    museum: 'Van Gogh Museum / Art Institute of Chicago / Musée d’Orsay',
    medium: 'Oil on canvas',
    story:
      'Van Gogh painted his modest room in Arles to express total calm and rest. He flattened shadows intentionally so it echoed Japanese woodblock prints — the tilted floor boards and cheerful mustard chairs wrap around the viewer like a warm sanctuary.',
    whatToStudy:
      'Complementary color harmony: rich blue walls make the yellow-ochre bed and coral blanket sing immediately.',
    studyPrompt: 'Sketch your own bedroom or desk corner focusing on cozy skewed angles and warm-vs-cool wall colors',
    studyConstraint: 'Skip cast shadows completely — let bold flat color contrast define every object',
    palette: { name: 'Arles Sanctuary', colors: ['#4C729E', '#D8AE48', '#B85D43'] },
    quiz: {
      question: 'Why are the shadows deliberately flat in The Bedroom?',
      options: ['Van Gogh ran out of black paint', 'He wanted it to echo calm Japanese woodblock prints', 'He painted it strictly in pitch darkness'],
      correctIndex: 1,
      fact: 'He wrote that the colors alone should suggest "rest or sleep in general."',
    },
    aicQuery: 'The Bedroom Van Gogh',
  },
  {
    id: 'water-lilies',
    title: 'Water Lilies',
    artist: 'Claude Monet',
    year: '1906',
    movement: 'Impressionism',
    museum: 'Art Institute of Chicago',
    medium: 'Oil on canvas',
    story:
      'Monet removed the horizon completely so the viewer floats right inside the reflection of sky, clouds, and drifting willow shadows. Looking at the pond taught him to paint the *light between objects*, not just the solid lily pads themselves.',
    whatToStudy:
      'Eliminating the horizon and letting cool blue sky reflections sit directly beneath bright pink-cream floating shapes.',
    studyPrompt: 'Paint water reflections or puddle light with zero visible shoreline or horizon line',
    studyConstraint: 'Keep all water reflections as soft horizontal strokes and floating shapes crisp',
    palette: { name: 'Giverny Pond', colors: ['#5B7E8C', '#C4959C', '#4E6B4F'] },
    quiz: {
      question: 'What bold compositional choice defines Monet’s late Water Lilies?',
      options: ['Removing the horizon line completely', 'Drawing strict black outlines around flowers', 'Centering a tall marble fountain'],
      correctIndex: 0,
      fact: 'Dropping the horizon turned the canvas into an enveloping window of pure floating color and reflection.',
    },
    aicQuery: 'Water Lilies Claude Monet 1906',
  },
  {
    id: 'two-fridas',
    title: 'The Two Fridas',
    artist: 'Frida Kahlo',
    year: '1939',
    movement: 'Surrealism / Folk Art',
    museum: 'Museo de Arte Moderno, Mexico City',
    medium: 'Oil on canvas',
    story:
      'Created during a period of deep personal change, Kahlo painted two versions of herself seated side by side holding hands against a stormy sky — honoring both her European heritage and her Mexican roots in honest, unflinching symbolism.',
    whatToStudy:
      'Symmetry broken by small emotional details, restrained earth-and-white costumes, and dramatic sky mood.',
    studyPrompt: 'Draw a symmetrical composition of two contrasting versions of the same object, hand, or quiet scene',
    studyConstraint: 'Connect both halves with one small continuous line or shared accent color',
    palette: { name: 'Coyoacán Storm', colors: ['#5B636E', '#F0ECE3', '#A63A3A'] },
    quiz: {
      question: 'Where is The Two Fridas permanently displayed?',
      options: ['Museo de Arte Moderno, Mexico City', 'Uffizi Gallery, Florence', 'Tate Modern, London'],
      correctIndex: 0,
      fact: 'It is one of Kahlo’s largest paintings and anchors Mexico City’s Museo de Arte Moderno.',
    },
  },
  {
    id: 'nocturne-black-gold',
    title: 'Nocturne in Black and Gold: The Falling Rocket',
    artist: 'James McNeill Whistler',
    year: '1875',
    movement: 'Tonalism',
    museum: 'Detroit Institute of Arts',
    medium: 'Oil on panel',
    story:
      'Painted like music rather than photography — Whistler used almost abstract smoky blue-charcoal washes punctuated only by tiny glowing gold sparks of fireworks falling over London’s Cremorne Gardens. It sparked one of art history’s most famous debates over what “counts” as finished art.',
    whatToStudy:
      'Atmospheric restraint: 95% muted low-contrast fog makes 5% tiny bright sparks feel radiant.',
    studyPrompt: 'Paint a quiet night scene where 90% is smoky soft blue-grey wash and only tiny sparks shine bright',
    studyConstraint: 'Use zero outlines — let every shape dissolve softly into mist',
    palette: { name: 'Falling Rocket', colors: ['#232C33', '#4B575E', '#E4B85A'] },
    quiz: {
      question: 'Why did Whistler title many night paintings “Nocturnes”?',
      options: ['To connect visual color harmony to music', 'Because he painted them on piano wood', 'To honor a night-sky telescope'],
      correctIndex: 0,
      fact: 'Whistler named paintings after musical terms (Nocturnes, Symphonies, Arrangements) to prioritize mood over literal storytelling.',
    },
  },
  {
    id: 'paris-street-rainy',
    title: 'Paris Street; Rainy Day',
    artist: 'Gustave Caillebotte',
    year: '1877',
    movement: 'Impressionism',
    museum: 'Art Institute of Chicago',
    medium: 'Oil on canvas',
    story:
      'A crisp rainy photograph before street photography even existed. Caillebotte slices a streetlamp cleanly down the middle, uses wet cobblestones to bounce pale sky glow upward, and crops passing umbrellas right off the frame edge.',
    whatToStudy:
      'Cool overcast value harmony + candid cinematic cropping that makes a street corner feel instantly modern.',
    studyPrompt: 'Draw a rainy street corner with repeating umbrella curves and pale sky reflections across wet pavement',
    studyConstraint: 'Crop one figure or streetlight boldly off the edge like a candid 35mm photo',
    palette: { name: 'Rainy Boulevard', colors: ['#6B7278', '#C6CBCF', '#2E3136'] },
    quiz: {
      question: 'What creates the bright glow across the wet street in Paris Street; Rainy Day?',
      options: ['Street-level shop neon', 'Reflected cool overcast sky light bouncing off cobblestones', 'Thick white chalk outlines'],
      correctIndex: 1,
      fact: 'Wet surfaces act like quiet dark mirrors reflecting the bright overcast sky above.',
    },
    aicQuery: 'Paris Street Rainy Day Caillebotte',
  },
  {
    id: 'american-gothic',
    title: 'American Gothic',
    artist: 'Grant Wood',
    year: '1930',
    movement: 'Regionalism',
    museum: 'Art Institute of Chicago',
    medium: 'Oil on beaverboard',
    story:
      'Inspired by a tiny Iowa farmhouse with a surprisingly fancy Gothic arched window, Wood asked his sister and his dentist to pose as imagined residents. Echoing the three-prong pitchfork shape quietly across collars, faces, and windows creates uncanny rhythm.',
    whatToStudy:
      'Motif repetition — repeating one subtle line shape across clothing, tools, and architecture glues a composition together.',
    studyPrompt: 'Design a quiet character or still life repeating one simple geometric motif 3+ times across the scene',
    studyConstraint: 'Keep the background architecture crisp and slightly flattened behind your foreground anchor',
    palette: { name: 'Iowa Pitchfork', colors: ['#5B584C', '#D8D2C5', '#8C6248'] },
    quiz: {
      question: 'Who actually posed as the two figures in American Gothic?',
      options: ['Two farmers from Illinois', 'Grant Wood’s sister and his dentist', 'Wood’s art school professors'],
      correctIndex: 1,
      fact: 'Nan Wood Graham and Dr. Byron McKeeby modeled for the painting in front of the Eldon, Iowa house.',
    },
    aicQuery: 'American Gothic Grant Wood',
  },
  {
    id: 'wanderer-fog',
    title: 'Wanderer above the Sea of Fog',
    artist: 'Caspar David Friedrich',
    year: 'c. 1818',
    movement: 'Romanticism',
    museum: 'Hamburger Kunsthalle, Hamburg',
    medium: 'Oil on canvas',
    story:
      'Instead of showing the traveler’s face, Friedrich turns him completely away from us — inviting the viewer to step right inside his dark coat and look out across vast misty mountain peaks themselves.',
    whatToStudy:
      'Dark foreground silhouette framing stacked atmospheric pale depth layers from near crags to distant fog.',
    studyPrompt: 'Draw a dark figure seen from behind looking out over 4 overlapping pale misty hills or rooftops',
    studyConstraint: 'Make every layer behind the viewer progressively lighter and softer',
    palette: { name: 'Sea of Fog', colors: ['#292E30', '#8F9BA1', '#DFE3E3'] },
    quiz: {
      question: 'Why does turning the traveler’s back toward us make this painting feel so immersive?',
      options: ['It hides the horizon completely', 'It lets the viewer step into his perspective and gaze outward', 'It saves canvas width'],
      correctIndex: 1,
      fact: 'This classic device is called a Rückenfigur ("back-facing figure") — a favorite tool in Romantic landscape painting.',
    },
  },
];

export function getDailyArtworkIndex(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.abs(dayOfYear) % DAILY_ARTWORKS.length;
}
