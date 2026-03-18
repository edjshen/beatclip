import { Play, Pause, Download, Copy, RotateCcw } from 'lucide-react';
import { Pattern } from '../types';
import { downloadMIDI, copyToClipboard } from '../export';
import { useState } from 'react';

interface TransportProps {
  pattern: Pattern;
  isPlaying: boolean;
  bpm: number;
  onPlayPause: () => void;
  onBpmChange: (bpm: number) => void;
  onReset: () => void;
}

export function Transport({
  pattern,
  isPlaying,
  bpm,
  onPlayPause,
  onBpmChange,
  onReset,
}: TransportProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(pattern);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-gray-900 border-t border-gray-800 p-4">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        {/* Play Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={onPlayPause}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isPlaying
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
          </button>
          
          <button
            onClick={onReset}
            className="w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-300 transition-all"
            title="Reset to original pattern"
          >
            <RotateCcw size={16} />
          </button>
        </div>

        {/* BPM Control */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">BPM</span>
          <input
            type="range"
            min="60"
            max="200"
            value={bpm}
            onChange={(e) => onBpmChange(Number(e.target.value))}
            className="w-32 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-lg font-mono font-bold text-white w-12 text-right">
            {bpm}
          </span>
        </div>

        {/* Export Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
              copied
                ? 'bg-green-600 text-white'
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white'
            }`}
          >
            <Copy size={16} />
            {copied ? 'Copied!' : 'Copy Text'}
          </button>
          
          <button
            onClick={() => downloadMIDI(pattern)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-2 transition-all"
          >
            <Download size={16} />
            Export MIDI
          </button>
        </div>
      </div>
    </div>
  );
}
