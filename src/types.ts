export type Intent = 'practice' | 'piece';

export type TimeEnergy = '10m' | '30m' | '60m';

export type ToolMedium = 'pencil' | 'digital' | 'paint' | 'nearby';

export type VibeTag =
  | 'Cozy'
  | 'Observational'
  | 'Moody'
  | 'Whimsical'
  | 'Minimal'
  | 'Dramatic'
  | 'Loose'
  | 'Nature'
  | 'Urban'
  | 'Atmospheric';

export type RerollSlot = 'subject' | 'style' | 'constraint' | 'palette';

export interface UserPreferences {
  intent: Intent;
  time: TimeEnergy;
  tool: ToolMedium;
}

export interface ColorPalette {
  name: string;
  colors: [string, string, string];
}

export interface ArtPrompt {
  id: string;
  sentence: string;
  intent: Intent;
  time: TimeEnergy;
  tool: ToolMedium;
  subject: string;
  style: string;
  constraint: string;
  vibe: VibeTag;
  palette: ColorPalette;
}

export interface LockState {
  subject: boolean;
  style: boolean;
  constraint: boolean;
  palette: boolean;
}

export interface TasteProfile {
  likedVibes: Record<string, number>;
  likedStyles: Record<string, number>;
  skippedVibes: VibeTag[];
  skippedStyles: string[];
  skippedPrompts: string[];
  likedCount: number;
  skippedCount: number;
}

export interface SketchbookLogEntry {
  id: string;
  promptId: string;
  sentence: string;
  intent: Intent;
  minutes: number;
  skills: string[];
  note: string;
  sessionKind?: 'study' | 'play';
  completedAt: number;
}

export interface SavedPrompt {
  prompt: ArtPrompt;
  savedAt: number;
  note: string;
  done: boolean;
}

export interface ArtistStudy {
  name: string;
  discipline: string;
  notice: string;
}

export interface BookRecommendation {
  title: string;
  author: string;
  why: string;
}

export interface ArtSchoolGuide {
  summary: string;
  breakdown: {
    shapes: string;
    colors: string;
    lineWeight: string;
  };
  drill: string;
  artists: ArtistStudy[];
  suppliesByTool: Record<ToolMedium, string>;
  book: BookRecommendation;
}

export type ThemeMode = 'paper' | 'night';
