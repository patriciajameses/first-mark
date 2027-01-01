export type ArtistEra = 'historical' | 'current';

export interface PinnedArtwork {
  id: string;
  title: string;
  year?: string;
  medium?: string;
  note?: string;
  imageUrl?: string; // external URL or local data URL
  wikiQuery?: string; // optional public-domain lookup via Wikipedia API
  palette: [string, string, string];
}

export interface PinnedArtist {
  id: string;
  name: string;
  era: ArtistEra;
  handle?: string; // e.g. "@jamesgurneyart" or website URL
  discipline: string;
  styleNotes: string;
  palette: [string, string, string];
  artworks: PinnedArtwork[];
}

export interface SavedStyleMix {
  id: string;
  artistName: string;
  artworkTitle: string;
  artStyles: string[];
  clothing: string[];
  cinema: string[];
  albums: string[];
  custom: string[];
  palette: [string, string, string];
  createdAt: number;
}

export const STARTER_PINNED_ARTISTS: PinnedArtist[] = [
  {
    id: 'monet',
    name: 'Claude Monet',
    era: 'historical',
    discipline: 'Impressionist oil painting',
    styleNotes: 'Broken dappled brushstrokes, shimmering light over water, soft lost edges, lilac shadows instead of black.',
    palette: ['#a9c1d4', '#b8aad0', '#9eb8a7'],
    artworks: [
      {
        id: 'monet-lilies',
        title: 'Water Lilies',
        year: 'c. 1916',
        medium: 'Oil on canvas',
        note: 'Watch how cool violet shadows make the cream blossoms glow.',
        imageUrl:
          'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Reflections_of_Clouds_on_the_Water-Lily_Pond.jpg/960px-Reflections_of_Clouds_on_the_Water-Lily_Pond.jpg',
        wikiQuery: 'Water Lilies Monet series',
        palette: ['#9eb8a7', '#b8aad0', '#e8d9e0'],
      },
      {
        id: 'monet-parasol',
        title: 'Woman with a Parasol',
        year: '1875',
        medium: 'Oil on canvas',
        note: 'Airy upward camera angle with luminous backlit dress edges.',
        wikiQuery: 'Woman with a Parasol Madame Monet and Her Son',
        palette: ['#a9c1d4', '#efe1c4', '#7e9b85'],
      },
      {
        id: 'monet-sunrise',
        title: 'Impression, Sunrise',
        year: '1872',
        medium: 'Oil on canvas',
        note: 'One warm glowing accent carries the entire misty blue harmony.',
        imageUrl:
          'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/960px-Monet_-_Impression%2C_Sunrise.jpg',
        wikiQuery: 'Impression Sunrise Monet',
        palette: ['#6889a3', '#d98f6c', '#c8c4be'],
      },
    ],
  },
  {
    id: 'mucha',
    name: 'Alphonse Mucha',
    era: 'historical',
    discipline: 'Art Nouveau illustration & posters',
    styleNotes: 'Flowing whiplash ink lines, botanical halo frames, soft jewel pastels, decorative rhythm.',
    palette: ['#d9b6c1', '#c7a96f', '#6b5079'],
    artworks: [
      {
        id: 'mucha-seasons',
        title: 'Gismonda (Sarah Bernhardt)',
        year: '1894',
        medium: 'Color lithograph poster',
        note: 'Notice how flowing hair, robes, and halo lettering frame the figure.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Sarah_Bernhardt_Mucha_.jpg',
        wikiQuery: 'Art Nouveau posters and graphic arts',
        palette: ['#d9b6c1', '#efe1c4', '#6d826f'],
      },
      {
        id: 'mucha-reverie',
        title: 'Rêverie',
        year: '1897',
        medium: 'Color lithograph',
        note: 'Balanced ornate border with calm negative space behind the face.',
        wikiQuery: 'Alphonse Mucha Reverie 1897',
        palette: ['#c7a96f', '#a896b3', '#efe6d8'],
      },
    ],
  },
  {
    id: 'hokusai',
    name: 'Katsushika Hokusai',
    era: 'historical',
    discipline: 'Ukiyo-e woodblock printmaking',
    styleNotes: 'Sweeping curving silhouettes, bold flat shapes, Prussian blue harmonies, dramatic scale contrast.',
    palette: ['#23446b', '#ede5d2', '#b9a483'],
    artworks: [
      {
        id: 'hokusai-wave',
        title: 'The Great Wave off Kanagawa',
        year: 'c. 1831',
        medium: 'Polychrome woodblock print',
        note: 'Tiny distant Mount Fuji anchors the roaring curve of foam.',
        wikiQuery: 'The Great Wave off Kanagawa Hokusai',
        palette: ['#23446b', '#ede5d2', '#b9a483'],
      },
      {
        id: 'hokusai-fuji',
        title: 'Fine Wind, Clear Morning',
        year: 'c. 1830',
        medium: 'Polychrome woodblock print',
        note: 'Minimalist red cone against scalloped white-and-blue sky bands.',
        wikiQuery: 'Fine Wind Clear Morning Hokusai',
        palette: ['#a6503b', '#4d7798', '#f0e7d6'],
      },
    ],
  },
  {
    id: 'gurney',
    name: 'James Gurney',
    era: 'current',
    handle: 'https://www.instagram.com/jamesgurneyart/',
    discipline: 'Gouache plein-air & imaginative realism',
    styleNotes: 'Compact outdoor gouache studies, crisp sunlit vs cool shadow temperature shifts, charming everyday scenes.',
    palette: ['#6d8a78', '#e6c596', '#4c5970'],
    artworks: [
      {
        id: 'gurney-pleinair',
        title: 'Golden hour street corner study',
        year: 'Ongoing',
        medium: 'Gouache in sketchbook',
        note: 'Add a screenshot or photo of your favorite piece from his feed here.',
        palette: ['#e6c596', '#4c5970', '#8b9d86'],
      },
    ],
  },
];

export const MIXER_PRESETS = {
  artStyles: [
    'Impressionist oil dabs',
    'Art Nouveau ink line',
    'Ukiyo-e flat shapes',
    'Velvet storybook gouache',
    'Botanical watercolor',
    'Sumi ink wash',
    'Loose charcoal gesture',
    'Grainy risograph print',
  ],
  clothing: [
    'Edwardian lace & ribbons',
    'Oversized vintage knit',
    'Crisp linen tailoring',
    'Romantic cottagecore',
    'Layered streetwear',
    'Minimalist monochrome',
    'Pleated wool coat',
    'Embroidered velvet cloak',
  ],
  cinema: [
    'Studio Ghibli daylight',
    'Wong Kar-wai neon rain',
    'Sofia Coppola pastel haze',
    'Wes Anderson symmetry',
    'French New Wave grain',
    'A24 twilight mood',
    'Amélie warm golden tint',
    'Silent-film chiaroscuro',
  ],
  albums: [
    'Dream-pop lilac haze',
    'Blue Note jazz geometry',
    'Botanical vinyl folk',
    'Shoegaze soft blur',
    'City-pop sunset glow',
    'Chamber piano minimalism',
    'Indie lo-fi cassette',
    'Classical concerto plate',
  ],
} as const;
