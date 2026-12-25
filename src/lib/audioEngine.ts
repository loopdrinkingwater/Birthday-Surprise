// Lightweight Web Audio API Romantic Instrumental Synthesizer + Audio Track Player
// Plays a gentle warm acoustic piano/harp chord progression when no custom MP3 is uploaded,
// or plays the uploaded Supabase Storage audio track cleanly.

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private synthTimer: number | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private currentUrl = '';
  private volume = 0.55;
  private chordIndex = 0;

  // Romantic Fmaj7 -> Dm9 -> Bbmaj7 -> C6sus4 progression
  private readonly chords = [
    [174.61, 261.63, 329.63, 440.0], // Fmaj7
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [116.54, 233.08, 293.66, 349.23], // Bbmaj7
    [130.81, 261.63, 329.63, 392.0], // C
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playNote(freq: number, delaySec: number, durationSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(freq * 2, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.08, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.28, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(noteGain);
    subOsc.connect(subGain);
    subGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + durationSec + 0.05);
    subOsc.stop(now + durationSec + 0.05);
  }

  private scheduleArpeggio() {
    if (!this.isPlaying) return;
    const chord = this.chords[this.chordIndex % this.chords.length];
    this.chordIndex += 1;
    chord.forEach((freq, idx) => {
      this.playNote(freq, idx * 0.42, 3.2);
    });
    // Gentle high melody sparkle
    const topFreq = chord[3] * 2;
    this.playNote(topFreq, 1.85, 2.1);
  }

  async start(trackUrl: string, volume: number): Promise<boolean> {
    this.volume = Math.max(0, Math.min(1, volume));
    this.stop();
    this.isPlaying = true;
    this.currentUrl = trackUrl;

    if (trackUrl && trackUrl.trim().length > 0) {
      try {
        const audio = new Audio(trackUrl);
        audio.loop = true;
        audio.volume = this.volume;
        audio.crossOrigin = 'anonymous';
        this.audioEl = audio;
        await audio.play();
        return true;
      } catch {
        // Browser may block autoplay or URL may fail; fall back to paused state unless triggered by gesture
        this.isPlaying = false;
        return false;
      }
    }

    // Built-in romantic instrumental synth
    const ctx = this.ensureContext();
    if (!ctx) {
      this.isPlaying = false;
      return false;
    }
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume * 0.35, ctx.currentTime);
    }
    this.scheduleArpeggio();
    this.synthTimer = window.setInterval(() => {
      this.scheduleArpeggio();
    }, 3400);
    return true;
  }

  stop() {
    this.isPlaying = false;
    this.currentUrl = '';
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.08);
    }
  }

  getPlaying(): boolean {
    return this.isPlaying;
  }

  getCurrentUrl(): string {
    return this.currentUrl;
  }

  playCelebrationChime(enabled: boolean, sfxUrl?: string) {
    if (!enabled) return;
    if (sfxUrl && sfxUrl.trim().length > 0) {
      const sfx = new Audio(sfxUrl);
      sfx.volume = Math.min(1, this.volume + 0.15);
      void sfx.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playNote(f, idx * 0.11, 1.3);
    });
  }
}

export const audioEngine = new RomanticAudioEngine();
