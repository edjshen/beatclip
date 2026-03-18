import { Pattern } from '../types';
import { audioEngine } from '../audio';

interface SequencerGridProps {
  pattern: Pattern;
  currentStep: number;
  isPlaying: boolean;
  onPatternChange: (pattern: Pattern) => void;
}

const trackColors = [
  'bg-rose-500',      // Kick
  'bg-amber-500',     // Snare
  'bg-cyan-500',      // Closed Hat
  'bg-violet-500',    // Open Hat
];

const trackHoverColors = [
  'hover:bg-rose-400',
  'hover:bg-amber-400',
  'hover:bg-cyan-400',
  'hover:bg-violet-400',
];

export function SequencerGrid({ pattern, currentStep, isPlaying, onPatternChange }: SequencerGridProps) {
  const toggleStep = (trackIndex: number, stepIndex: number) => {
    const newTracks = [...pattern.tracks];
    const step = newTracks[trackIndex].steps[stepIndex];
    
    newTracks[trackIndex] = {
      ...newTracks[trackIndex],
      steps: newTracks[trackIndex].steps.map((s, i) =>
        i === stepIndex ? { ...s, active: !s.active } : s
      ),
    };
    
    // Preview sound when activating
    if (!step.active) {
      audioEngine.previewSound(trackIndex);
    }
    
    onPatternChange({
      ...pattern,
      tracks: newTracks,
    });
  };

  const updateVelocity = (trackIndex: number, stepIndex: number, velocity: number) => {
    const newTracks = [...pattern.tracks];
    
    newTracks[trackIndex] = {
      ...newTracks[trackIndex],
      steps: newTracks[trackIndex].steps.map((s, i) =>
        i === stepIndex ? { ...s, velocity } : s
      ),
    };
    
    onPatternChange({
      ...pattern,
      tracks: newTracks,
    });
  };

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">{pattern.name}</h2>
        <p className="text-gray-400">{pattern.genre} • {pattern.bpm} BPM</p>
      </div>
      
      {/* Step numbers */}
      <div className="flex mb-2 ml-24">
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            className={`w-10 h-6 flex items-center justify-center text-xs font-mono ${
              i === currentStep && isPlaying
                ? 'text-blue-400 font-bold'
                : i % 4 === 0
                ? 'text-gray-300'
                : 'text-gray-600'
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
      
      {/* Tracks */}
      <div className="space-y-2">
        {pattern.tracks.map((track, trackIndex) => (
          <div key={track.name} className="flex items-center gap-2">
            {/* Track label */}
            <button
              onClick={() => audioEngine.previewSound(trackIndex)}
              className="w-20 text-right pr-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              {track.name}
            </button>
            
            {/* Steps */}
            <div className="flex gap-1">
              {track.steps.map((step, stepIndex) => (
                <button
                  key={stepIndex}
                  onClick={() => toggleStep(trackIndex, stepIndex)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    // Cycle velocity: 100 -> 75 -> 50 -> 100
                    const velocities = [100, 75, 50];
                    const currentIdx = velocities.indexOf(step.velocity);
                    const newVelocity = velocities[(currentIdx + 1) % velocities.length];
                    updateVelocity(trackIndex, stepIndex, newVelocity);
                  }}
                  className={`w-10 h-10 rounded-md transition-all duration-100 ${
                    step.active
                      ? `${trackColors[trackIndex]} ${trackHoverColors[trackIndex]} shadow-lg`
                      : 'bg-gray-800 hover:bg-gray-750'
                  } ${
                    stepIndex === currentStep && isPlaying
                      ? 'ring-2 ring-white ring-opacity-50'
                      : ''
                  } ${
                    stepIndex % 4 === 0 ? 'border-l-2 border-gray-600' : ''
                  }`}
                  style={{
                    opacity: step.active ? step.velocity / 100 : 1,
                  }}
                  title={`${track.name} - Step ${stepIndex + 1}${step.active ? ` (Velocity: ${step.velocity})` : ''}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="mt-8 p-4 bg-gray-800 rounded-lg">
        <p className="text-xs text-gray-400 mb-2">Tips:</p>
        <ul className="text-xs text-gray-500 space-y-1">
          <li>• Click a step to toggle it on/off</li>
          <li>• Right-click a step to cycle velocity (100% → 75% → 50%)</li>
          <li>• Click track name to preview the sound</li>
        </ul>
      </div>
    </div>
  );
}
