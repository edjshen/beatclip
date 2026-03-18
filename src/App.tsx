import { useState, useEffect, useCallback, useRef } from 'react';
import type { Pattern, Genre } from './types';
import { GENRES } from './types';
import { PRESET_PATTERNS } from './patterns';
import { Midi } from '@tonejs/midi';
import { Play, Pause, Download, Copy, Disc3, Volume2, VolumeX } from 'lucide-react';
import './App.css';

// Web Audio API synth
class DrumSynth {
  ctx: AudioContext | null = null;
  
  constructor() {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  
  playKick(velocity: number = 1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(velocity * 0.8, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.5);
  }
  
  playSnare(velocity: number = 1) {
    if (!this.ctx) return;
    const noise = this.ctx.createBufferSource();
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    noise.buffer = noiseBuffer;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(velocity * 0.6, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    noise.start(this.ctx.currentTime);
  }
  
  playHat(closed: boolean = true, velocity: number = 1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    filter.type = 'highpass';
    filter.frequency.value = 8000;
    
    osc.type = 'square';
    osc.frequency.value = closed ? 8000 : 6000;
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    const duration = closed ? 0.05 : 0.15;
    gain.gain.setValueAtTime(velocity * 0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }
}

const synth = new DrumSynth();

function App() {
  const [selectedGenre, setSelectedGenre] = useState<Genre>('Hip-Hop');
  const [currentPattern, setCurrentPattern] = useState<Pattern>(PRESET_PATTERNS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [bpm, setBpm] = useState(currentPattern.bpm);
  const [isMuted, setIsMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const intervalRef = useRef<number | null>(null);
  
  const genrePatterns = PRESET_PATTERNS.filter(p => p.genre === selectedGenre);
  
  const toggleStep = (trackIndex: number, stepIndex: number) => {
    const newPattern = { ...currentPattern };
    newPattern.tracks = [...newPattern.tracks];
    newPattern.tracks[trackIndex] = {
      ...newPattern.tracks[trackIndex],
      steps: [...newPattern.tracks[trackIndex].steps]
    };
    newPattern.tracks[trackIndex].steps[stepIndex] = {
      ...newPattern.tracks[trackIndex].steps[stepIndex],
      active: !newPattern.tracks[trackIndex].steps[stepIndex].active
    };
    setCurrentPattern(newPattern);
  };
  
  const playStep = useCallback((stepIndex: number) => {
    if (isMuted) return;
    currentPattern.tracks.forEach((track, i) => {
      if (track.steps[stepIndex].active) {
        const vel = track.steps[stepIndex].velocity / 127;
        switch (i) {
          case 0: synth.playKick(vel); break;
          case 1: synth.playSnare(vel); break;
          case 2: synth.playHat(true, vel); break;
          case 3: synth.playHat(false, vel); break;
        }
      }
    });
  }, [currentPattern, isMuted]);
  
  useEffect(() => {
    if (isPlaying) {
      const stepTime = (60 / bpm) * 1000 / 4;
      intervalRef.current = window.setInterval(() => {
        setCurrentStep(s => {
          const next = (s + 1) % 16;
          playStep(next);
          return next;
        });
      }, stepTime);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setCurrentStep(0);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, bpm, playStep]);
  
  const downloadMIDI = () => {
    const midi = new Midi();
    const track = midi.addTrack();
    
    const noteMap = [36, 38, 42, 46];
    
    currentPattern.tracks.forEach((trk, trackIdx) => {
      trk.steps.forEach((step, stepIdx) => {
        if (step.active) {
          track.addNote({
            midi: noteMap[trackIdx],
            time: stepIdx * 0.25,
            duration: 0.1,
            velocity: step.velocity
          });
        }
      });
    });
    
    const arr = midi.toArray();
    const blob = new Blob([arr as unknown as ArrayBuffer], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BeatClip_${currentPattern.genre}_${currentPattern.name}_${bpm}.mid`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const copyToClipboard = () => {
    const kickSteps = currentPattern.tracks[0].steps.map((s, i) => s.active ? i + 1 : null).filter(Boolean).join(',');
    const snareSteps = currentPattern.tracks[1].steps.map((s, i) => s.active ? i + 1 : null).filter(Boolean).join(',');
    
    const text = `BeatClip Pattern: ${currentPattern.name} (${currentPattern.genre}) @ ${bpm} BPM

Ableton Drum Rack Format:
Kick: ${currentPattern.tracks[0].steps.map(s => s.active ? 'x' : '.').join('')}
Snare: ${currentPattern.tracks[1].steps.map(s => s.active ? 'x' : '.').join('')}
Closed Hat: ${currentPattern.tracks[2].steps.map(s => s.active ? 'x' : '.').join('')}
Open Hat: ${currentPattern.tracks[3].steps.map(s => s.active ? 'x' : '.').join('')}

FL Studio Piano Roll:
Kick (C3) | Steps: ${kickSteps || 'none'}
Snare (D3) | Steps: ${snareSteps || 'none'}
`;
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const getTrackColor = (index: number) => {
    switch (index) {
      case 0: return 'bg-rose-500';
      case 1: return 'bg-blue-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <header className="bg-gray-900 border-b border-gray-800 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Disc3 className="w-8 h-8 text-cyan-400" />
            <h1 className="text-2xl font-bold">BeatClip</h1>
          </div>
          <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </header>
      
      <main className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <h2 className="text-sm font-semibold text-gray-400 uppercase mb-3">Genre</h2>
            <div className="space-y-2">
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => {
                    setSelectedGenre(genre);
                    const patterns = PRESET_PATTERNS.filter(p => p.genre === genre);
                    if (patterns.length > 0) {
                      setCurrentPattern(patterns[0]);
                      setBpm(patterns[0].bpm);
                    }
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    selectedGenre === genre 
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' 
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <h2 className="text-sm font-semibold text-gray-400 uppercase mb-3">Patterns</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {genrePatterns.map(pattern => (
                <button
                  key={pattern.id}
                  onClick={() => {
                    setCurrentPattern(pattern);
                    setBpm(pattern.bpm);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    currentPattern.id === pattern.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  <div className="font-medium">{pattern.name}</div>
                  <div className="text-xs text-gray-500">{pattern.bpm} BPM</div>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">{currentPattern.name}</h2>
                <p className="text-gray-400">{currentPattern.genre} • Step Sequencer</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">BPM</span>
                  <input
                    type="range"
                    min="60"
                    max="180"
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="w-32 accent-cyan-400"
                  />
                  <span className="text-sm font-mono w-12">{bpm}</span>
                </div>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                    isPlaying ? 'bg-rose-500 hover:bg-rose-600' : 'bg-cyan-500 hover:bg-cyan-600 text-black'
                  }`}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {isPlaying ? 'Stop' : 'Play'}
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              {currentPattern.tracks.map((track, trackIdx) => (
                <div key={track.name} className="flex items-center gap-4">
                  <div className="w-24 text-sm font-medium text-gray-400">{track.name}</div>
                  <div className="flex-1 grid grid-cols-16 gap-1">
                    {track.steps.map((step, stepIdx) => (
                      <button
                        key={stepIdx}
                        onClick={() => toggleStep(trackIdx, stepIdx)}
                        className={`
                          aspect-square rounded-md transition-all
                          ${step.active ? `${getTrackColor(trackIdx)} shadow-lg` : 'bg-gray-800 hover:bg-gray-700'}
                          ${currentStep === stepIdx && isPlaying ? 'ring-2 ring-white' : ''}
                          ${stepIdx % 4 === 0 ? 'border-l-2 border-gray-600' : ''}
                        `}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex items-center gap-4 mt-2">
              <div className="w-24" />
              <div className="flex-1 grid grid-cols-4 gap-1 text-center text-xs text-gray-500">
                <span>1</span><span>2</span><span>3</span><span>4</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-lg font-semibold mb-4">Export to DAW</h3>
            <div className="flex flex-wrap gap-4">
              <button onClick={downloadMIDI} className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
                <Download className="w-5 h-5" />
                Download MIDI
              </button>
              <button onClick={copyToClipboard} className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${copied ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-gray-800 hover:bg-gray-700'}`}>
                <Copy className="w-5 h-5" />
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">Clipboard format works with Ableton Live, FL Studio, and Logic Pro</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
