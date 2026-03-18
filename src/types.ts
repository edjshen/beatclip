export interface Step {
  active: boolean;
  velocity: number;
}

export interface Track {
  name: string;
  steps: Step[];
}

export interface Pattern {
  id: string;
  name: string;
  genre: Genre;
  bpm: number;
  tracks: Track[];
}

export type Genre = 
  | 'Hip-Hop' 
  | 'Techno' 
  | 'House' 
  | 'DnB' 
  | 'Trap' 
  | 'Garage' 
  | 'Trance';

export const GENRES: Genre[] = [
  'Hip-Hop',
  'Techno', 
  'House',
  'DnB',
  'Trap',
  'Garage',
  'Trance'
];

export const TRACK_NAMES = ['Kick', 'Snare', 'Closed Hat', 'Open Hat'] as const;

export const createEmptySteps = (): Step[] => 
  Array(16).fill(null).map(() => ({ active: false, velocity: 100 }));

export const createEmptyTracks = (): Track[] =>
  TRACK_NAMES.map(name => ({
    name,
    steps: createEmptySteps()
  }));
