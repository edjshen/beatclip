import { Pattern } from './types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private currentStep = 0;
  private intervalId: number | null = null;
  private bpm = 120;
  private pattern: Pattern | null = null;
  private onStepCallback: ((step: number) => void) | null = null;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window !== 'undefined') {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setPattern(pattern: Pattern) {
    this.pattern = pattern;
    this.bpm = pattern.bpm;
  }

  setOnStepCallback(callback: (step: number) => void) {
    this.onStepCallback = callback;
  }

  private ensureContext() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.ctx) {
      this.init();
    }
  }

  // Kick drum synthesis
  private playKick(time: number, velocity: number) {
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
    
    const vel = velocity / 127;
    gain.gain.setValueAtTime(vel, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(time);
    osc.stop(time + 0.5);
  }

  // Snare drum synthesis
  private playSnare(time: number, velocity: number) {
    if (!this.ctx) return;
    
    // Tone component
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(250, time);
    
    const vel = velocity / 127;
    oscGain.gain.setValueAtTime(vel * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    
    osc.start(time);
    osc.stop(time + 0.15);
    
    // Noise component
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    const noiseGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    filter.type = 'highpass';
    filter.frequency.value = 1000;
    
    noiseGain.gain.setValueAtTime(vel, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    
    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    noise.start(time);
  }

  // Closed hi-hat synthesis
  private playClosedHat(time: number, velocity: number) {
    if (!this.ctx) return;
    
    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    filter.type = 'highpass';
    filter.frequency.value = 8000;
    
    const vel = velocity / 127;
    gain.gain.setValueAtTime(vel * 0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
    
    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start(time);
  }

  // Open hi-hat synthesis
  private playOpenHat(time: number, velocity: number) {
    if (!this.ctx) return;
    
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    
    const vel = velocity / 127;
    gain.gain.setValueAtTime(vel * 0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
    
    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start(time);
  }

  private playStep(stepIndex: number) {
    if (!this.ctx || !this.pattern) return;
    
    const time = this.ctx.currentTime;
    
    this.pattern.tracks.forEach((track, trackIndex) => {
      const step = track.steps[stepIndex];
      if (step.active) {
        switch (trackIndex) {
          case 0: // Kick
            this.playKick(time, step.velocity);
            break;
          case 1: // Snare
            this.playSnare(time, step.velocity);
            break;
          case 2: // Closed Hat
            this.playClosedHat(time, step.velocity);
            break;
          case 3: // Open Hat
            this.playOpenHat(time, step.velocity);
            break;
        }
      }
    });
    
    if (this.onStepCallback) {
      this.onStepCallback(stepIndex);
    }
  }

  play() {
    this.ensureContext();
    if (this.isPlaying || !this.pattern) return;
    
    this.isPlaying = true;
    this.currentStep = 0;
    
    const stepTime = (60 / this.bpm) * 1000 / 4; // 16th notes
    
    this.playStep(0);
    
    this.intervalId = window.setInterval(() => {
      this.currentStep = (this.currentStep + 1) % 16;
      this.playStep(this.currentStep);
    }, stepTime);
  }

  stop() {
    if (!this.isPlaying) return;
    
    this.isPlaying = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.play();
    }
  }

  getIsPlaying() {
    return this.isPlaying;
  }

  setBpm(bpm: number) {
    this.bpm = bpm;
    if (this.isPlaying) {
      this.stop();
      this.play();
    }
  }

  previewSound(trackIndex: number) {
    this.ensureContext();
    if (!this.ctx) return;
    
    const time = this.ctx.currentTime;
    switch (trackIndex) {
      case 0:
        this.playKick(time, 100);
        break;
      case 1:
        this.playSnare(time, 100);
        break;
      case 2:
        this.playClosedHat(time, 80);
        break;
      case 3:
        this.playOpenHat(time, 90);
        break;
    }
  }
}

export const audioEngine = new AudioEngine();
