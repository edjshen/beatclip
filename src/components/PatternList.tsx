import { Pattern, Genre } from '../types';
import { getPatternsByGenre } from '../patterns';
import { Music } from 'lucide-react';

interface PatternListProps {
  genre: Genre;
  selectedPattern: Pattern | null;
  onSelectPattern: (pattern: Pattern) => void;
}

export function PatternList({ genre, selectedPattern, onSelectPattern }: PatternListProps) {
  const patterns = getPatternsByGenre(genre);
  
  return (
    <div className="w-64 bg-gray-850 border-r border-gray-800 p-4 flex flex-col h-full">
      <p className="text-xs text-gray-400 mb-4 uppercase tracking-wider">
        {genre} Patterns
      </p>
      
      <div className="space-y-2">
        {patterns.map(pattern => (
          <button
            key={pattern.id}
            onClick={() => onSelectPattern(pattern)}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
              selectedPattern?.id === pattern.id
                ? 'bg-gray-700 text-white border border-gray-600'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-750 hover:text-white'
            }`}
          >
            <Music size={16} className={selectedPattern?.id === pattern.id ? 'text-blue-400' : 'text-gray-500'} />
            <div>
              <div className="font-medium text-sm">{pattern.name}</div>
              <div className="text-xs text-gray-500">{pattern.bpm} BPM</div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-gray-800 rounded-lg">
        <p className="text-xs text-gray-400">
          {patterns.length} presets available
        </p>
      </div>
    </div>
  );
}
