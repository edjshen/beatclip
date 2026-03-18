import type { Pattern, Genre } from './types';
import { createEmptyTracks } from './types';

// Helper to create a pattern with specific step indices for each track
const createPattern = (
  id: string,
  name: string,
  genre: Genre,
  bpm: number,
  kickSteps: number[],
  snareSteps: number[],
  closedHatSteps: number[],
  openHatSteps: number[] = []
): Pattern => {
  const tracks = createEmptyTracks();
  
  kickSteps.forEach(i => tracks[0].steps[i] = { active: true, velocity: 100 });
  snareSteps.forEach(i => tracks[1].steps[i] = { active: true, velocity: 100 });
  closedHatSteps.forEach(i => tracks[2].steps[i] = { active: true, velocity: 80 });
  openHatSteps.forEach(i => tracks[3].steps[i] = { active: true, velocity: 90 });
  
  return { id, name, genre, bpm, tracks };
};

export const PRESET_PATTERNS: Pattern[] = [
  // HIP-HOP
  // Boom Bap - Classic 90s hip-hop
  createPattern(
    'hiphop-1',
    'Boom Bap',
    'Hip-Hop',
    90,
    [0, 4, 8, 12],           // Kick on 1, 2, 3, 4
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats on 8ths
    [7, 15]                  // Open hats on off-beats
  ),
  
  // Trap - Modern trap beat
  createPattern(
    'hiphop-2',
    'Trap',
    'Hip-Hop',
    140,
    [0, 3, 7, 8, 10, 14],    // Kick with rolls
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [1, 3, 5, 7, 9, 11, 13, 15]  // Open hats on 16ths
  ),
  
  // West Coast - G-funk style
  createPattern(
    'hiphop-3',
    'West Coast',
    'Hip-Hop',
    95,
    [0, 2, 8, 10],           // Kick with syncopation
    [4, 12, 14],             // Snare with fill
    [0, 4, 8, 12],           // Closed hats on quarters
    [2, 6, 10]               // Open hats
  ),
  
  // Lo-Fi - Relaxed, swung beat
  createPattern(
    'hiphop-4',
    'Lo-Fi',
    'Hip-Hop',
    85,
    [0, 10],                 // Sparse kick
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    []                       // No open hats
  ),

  // TECHNO
  // Berlin 4/4 - Classic techno
  createPattern(
    'techno-1',
    'Berlin 4/4',
    'Techno',
    128,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),
  
  // Industrial - Hard, driving
  createPattern(
    'techno-2',
    'Industrial',
    'Techno',
    135,
    [0, 2, 4, 6, 8, 10, 12, 14], // Driving kick
    [4, 12],                 // Snare on 2 and 4
    [1, 3, 5, 7, 9, 11, 13, 15], // Off-beat hats
    []                       // No open hats
  ),
  
  // Melodic - Groovy techno
  createPattern(
    'techno-3',
    'Melodic',
    'Techno',
    124,
    [0, 3, 8, 11],           // Syncopated kick
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter note hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // Peak Time - Festival techno
  createPattern(
    'techno-4',
    'Peak Time',
    'Techno',
    130,
    [0, 1, 4, 5, 8, 9, 12, 13], // Fast rolls
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),

  // HOUSE
  // Chicago - Classic house
  createPattern(
    'house-1',
    'Chicago',
    'House',
    125,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [7, 15]                  // Open hats
  ),
  
  // Deep House - Groovy
  createPattern(
    'house-2',
    'Deep',
    'House',
    122,
    [0, 4, 8, 10, 12],       // Kick with shuffle
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // French - Filter house style
  createPattern(
    'house-3',
    'French',
    'House',
    120,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], // 16th hats
    []                       // No open hats
  ),
  
  // Jackin' - Funky house
  createPattern(
    'house-4',
    "Jackin'",
    'House',
    126,
    [0, 3, 6, 8, 11, 14],    // Funky kick pattern
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),

  // DNB
  // Amen - Classic breakbeat
  createPattern(
    'dnb-1',
    'Amen',
    'DnB',
    174,
    [0, 3, 6, 10],           // Complex kick
    [4, 8, 12, 14],          // Busy snare
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [1, 5, 9, 13]            // Open hats
  ),
  
  // Roller - Smooth DnB
  createPattern(
    'dnb-2',
    'Roller',
    'DnB',
    172,
    [0, 8],                  // Sparse kick
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),
  
  // Jump Up - Energetic
  createPattern(
    'dnb-3',
    'Jump Up',
    'DnB',
    176,
    [0, 2, 4, 6, 8, 10, 12, 14], // Heavy kick
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // Liquid - Smooth, soulful
  createPattern(
    'dnb-4',
    'Liquid',
    'DnB',
    170,
    [0, 10],                 // Sparse kick
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    []                       // No open hats
  ),

  // TRAP (EDM style)
  // Metro - Metro Boomin style
  createPattern(
    'trap-1',
    'Metro',
    'Trap',
    145,
    [0, 3, 7, 8, 11, 14],    // Bouncy kick
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [1, 3, 5, 7, 9, 11, 13, 15]  // Rolling open hats
  ),
  
  // Rage - Hyperpop/trap
  createPattern(
    'trap-2',
    'Rage',
    'Trap',
    150,
    [0, 2, 4, 6, 8, 10, 12, 14], // Fast kick
    [4, 12],                 // Snare on 2 and 4
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], // 16th hats
    []                       // No open hats
  ),
  
  // Emo - Emotional trap
  createPattern(
    'trap-3',
    'Emo',
    'Trap',
    140,
    [0, 8],                  // Sparse kick
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // Drill - UK Drill style
  createPattern(
    'trap-4',
    'Drill',
    'Trap',
    140,
    [0, 6, 10],              // Sliding kick
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),

  // GARAGE
  // 2-Step - UK Garage classic
  createPattern(
    'garage-1',
    '2-Step',
    'Garage',
    130,
    [0, 4, 10, 12],          // Bouncy kick
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 6, 8, 10, 14],    // Skipping hats
    [3, 7, 11, 15]           // Open hats
  ),
  
  // 4x4 - Four on the floor garage
  createPattern(
    'garage-2',
    '4x4',
    'Garage',
    128,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),
  
  // Bassline - Heavy bass garage
  createPattern(
    'garage-3',
    'Bassline',
    'Garage',
    135,
    [0, 3, 6, 8, 11, 14],    // Bouncy pattern
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // UKG - UK Garage modern
  createPattern(
    'garage-4',
    'UKG',
    'Garage',
    132,
    [0, 4, 8, 10, 12],       // Kick with shuffle
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),

  // TRANCE
  // Anthem - Classic trance
  createPattern(
    'trance-1',
    'Anthem',
    'Trance',
    138,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),
  
  // Progressive - Building energy
  createPattern(
    'trance-2',
    'Progressive',
    'Trance',
    130,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // Psy - Psytrance
  createPattern(
    'trance-3',
    'Psy',
    'Trance',
    145,
    [0, 2, 4, 6, 8, 10, 12, 14], // Driving kick
    [4, 12],                 // Snare on 2 and 4
    [0, 4, 8, 12],           // Quarter hats
    [2, 6, 10, 14]           // Open hats
  ),
  
  // Uplifting - Emotional trance
  createPattern(
    'trance-4',
    'Uplifting',
    'Trance',
    140,
    [0, 4, 8, 12],           // Four on the floor
    [4, 12],                 // Snare on 2 and 4
    [0, 2, 4, 6, 8, 10, 12, 14], // Closed hats
    [3, 7, 11, 15]           // Open hats
  ),
];

export const getPatternsByGenre = (genre: Genre): Pattern[] =>
  PRESET_PATTERNS.filter(p => p.genre === genre);

export const getPatternById = (id: string): Pattern | undefined =>
  PRESET_PATTERNS.find(p => p.id === id);
