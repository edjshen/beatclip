import { Midi } from '@tonejs/midi';
import { Pattern } from './types';

// Generate MIDI file from pattern
export function generateMIDI(pattern: Pattern): Uint8Array {
  const midi = new Midi();
  
  // Set tempo
  midi.header.setTempo(pattern.bpm);
  // Time signature is set via the header
  
  // Create tracks for each drum
  const drumMap: Record<number, number> = {
    0: 36, // Kick - C1
    1: 38, // Snare - D1
    2: 42, // Closed Hat - F#1
    3: 46, // Open Hat - A#1
  };
  
  pattern.tracks.forEach((track, trackIndex) => {
    const midiTrack = midi.addTrack();
    const drumNote = drumMap[trackIndex];
    
    track.steps.forEach((step, stepIndex) => {
      if (step.active) {
        // Each step is a 16th note = 0.25 quarter notes
        const time = stepIndex * 0.25;
        const duration = 0.1;
        const velocity = step.velocity / 127;
        
        midiTrack.addNote({
          midi: drumNote,
          time,
          duration,
          velocity,
        });
      }
    });
  });
  
  return midi.toArray();
}

// Download MIDI file
export function downloadMIDI(pattern: Pattern) {
  const midiData = generateMIDI(pattern);
  const blob = new Blob([new Uint8Array(midiData)], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${pattern.name.replace(/\s+/g, '_')}_${pattern.genre}.mid`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

// Generate text representation for Ableton/FL Studio
export function generateText(pattern: Pattern): string {
  const lines: string[] = [];
  
  lines.push(`Pattern: ${pattern.name}`);
  lines.push(`Genre: ${pattern.genre}`);
  lines.push(`BPM: ${pattern.bpm}`);
  lines.push('');
  lines.push('Step Sequencer Grid (16 steps):');
  lines.push('Step: 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16');
  lines.push('');
  
  pattern.tracks.forEach(track => {
    const row = track.steps.map((step) => {
      if (step.active) {
        // Show velocity as X (high), x (medium), . (low)
        if (step.velocity >= 100) return 'X ';
        if (step.velocity >= 70) return 'x ';
        return '. ';
      }
      return '- ';
    }).join(' ');
    
    lines.push(`${track.name.padEnd(12)}: ${row}`);
  });
  
  lines.push('');
  lines.push('Ableton Live Drum Rack Notes:');
  lines.push('- Kick: C1 (36)');
  lines.push('- Snare: D1 (38)');
  lines.push('- Closed Hat: F#1 (42)');
  lines.push('- Open Hat: A#1 (46)');
  
  return lines.join('\n');
}

// Copy pattern to clipboard
export async function copyToClipboard(pattern: Pattern): Promise<boolean> {
  const text = generateText(pattern);
  
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
}

// Generate FL Studio piano roll format (simplified)
export function generateFLStudioText(pattern: Pattern): string {
  const lines: string[] = [];
  
  lines.push(`; FL Studio Drum Pattern: ${pattern.name}`);
  lines.push(`; Genre: ${pattern.genre}`);
  lines.push(`; BPM: ${pattern.bpm}`);
  lines.push('');
  
  const drumNames: Record<number, string> = {
    0: 'Kick',
    1: 'Snare',
    2: 'ClosedHat',
    3: 'OpenHat',
  };
  
  pattern.tracks.forEach((track, trackIndex) => {
    lines.push(`[${drumNames[trackIndex]}]`);
    
    track.steps.forEach((step, stepIndex) => {
      if (step.active) {
        // FL uses ticks (96 per quarter note), 16th note = 24 ticks
        const tick = stepIndex * 24;
        lines.push(`  Tick=${tick}, Velocity=${step.velocity}`);
      }
    });
    
    lines.push('');
  });
  
  return lines.join('\n');
}
