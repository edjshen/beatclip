import { Genre, GENRES } from '../types';

interface GenreSelectorProps {
  selectedGenre: Genre | null;
  onSelectGenre: (genre: Genre) => void;
}

const genreColors: Record<Genre, string> = {
  'Hip-Hop': 'from-orange-500 to-red-600',
  'Techno': 'from-purple-500 to-indigo-600',
  'House': 'from-blue-500 to-cyan-600',
  'DnB': 'from-green-500 to-emerald-600',
  'Trap': 'from-pink-500 to-rose-600',
  'Garage': 'from-yellow-500 to-amber-600',
  'Trance': 'from-violet-500 to-purple-600',
};

export function GenreSelector({ selectedGenre, onSelectGenre }: GenreSelectorProps) {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 p-4 flex flex-col h-full">
      <h2 className="text-xl font-bold mb-6 text-white">BeatClip</h2>
      <p className="text-xs text-gray-400 mb-4 uppercase tracking-wider">Select Genre</p>
      
      <div className="space-y-2">
        {GENRES.map(genre => (
          <button
            key={genre}
            onClick={() => onSelectGenre(genre)}
            className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
              selectedGenre === genre
                ? `bg-gradient-to-r ${genreColors[genre]} text-white shadow-lg`
                : 'bg-gray-800 text-gray-300 hover:bg-gray-750 hover:text-white'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>
      
      <div className="mt-auto pt-6 border-t border-gray-800">
        <p className="text-xs text-gray-500">
          Drum patterns for DAWs
        </p>
      </div>
    </div>
  );
}
