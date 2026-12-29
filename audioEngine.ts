import type { MusicGenre } from '../types';

interface GenrePreset {
  bpm: number;
  scale: number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
  kickSteps: number[];
  snareSteps: number[];
}

const GENRE_PRESETS: Record<MusicGenre, GenrePreset> = {
  Afrobeat: { bpm: 108, scale: [220, 261.63, 293.66, 329.63, 392.0, 440.0], wave: 'triangle', bassWave: 'sine', kickSteps: [0, 3, 6, 8, 11], snareSteps: [4, 12] },
  Eletrónica: { bpm: 128, scale: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25], wave: 'sawtooth', bassWave: 'triangle', kickSteps: [0, 4, 8, 12], snareSteps: [4, 12] },
  Kizomba: { bpm: 94, scale: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0], wave: 'sine', bassWave: 'sine', kickSteps: [0, 3, 8, 11, 14], snareSteps: [6, 14] },
  'Lo-Fi': { bpm: 82, scale: [220.0, 261.63, 329.63, 349.23, 392.0, 493.88], wave: 'sine', bassWave: 'triangle', kickSteps: [0, 7, 10], snareSteps: [4, 12] },
  Acústica: { bpm: 98, scale: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88], wave: 'triangle', bassWave: 'sine', kickSteps: [0, 8], snareSteps: [4, 12] },
  Sintetizador: { bpm: 132, scale: [293.66, 349.23, 440.0, 523.25, 587.33, 659.25], wave: 'square', bassWave: 'sawtooth', kickSteps: [0, 4, 8, 12], snareSteps: [4, 12] },
};

let globalSoundEnabled = true;

export function setGlobalSoundEnabled(enabled: boolean): void {
  globalSoundEnabled = enabled;
  if (!enabled) gameMusic.stop();
}

export function isGlobalSoundEnabled(): boolean {
  return globalSoundEnabled;
}

let sharedCtx: AudioContext | null = null;
function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export type SfxKind =
  | 'tap'
  | 'match'
  | 'score'
  | 'hit'
  | 'win'
  | 'shoot'
  | 'shotgun'
  | 'jump'
  | 'goal'
  | 'crowd'
  | 'explosion'
  | 'zombie'
  | 'punch'
  | 'special'
  | 'turbo'
  | 'gameover'
  | 'reload';

export function playSfx(kind: SfxKind): void {
  if (!globalSoundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const tone = (fStart: number, fEnd: number, dur: number, type: OscillatorType, vol: number, delay = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, now + delay);
      if (fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, fEnd), now + delay + dur);
      }
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    const noise = (dur: number, vol: number, filterFreq: number, delay = 0) => {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, dur);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now + delay);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.02);
    };

    switch (kind) {
      case 'tap':
        tone(520, 420, 0.05, 'sine', 0.06);
        break;
      case 'shoot':
        tone(880, 140, 0.09, 'square', 0.08);
        noise(0.06, 0.09, 2600);
        break;
      case 'shotgun':
        noise(0.22, 0.22, 1600);
        tone(160, 45, 0.2, 'sawtooth', 0.14);
        break;
      case 'jump':
        tone(220, 580, 0.14, 'triangle', 0.1);
        break;
      case 'punch':
        noise(0.08, 0.14, 900);
        tone(180, 65, 0.1, 'sawtooth', 0.12);
        break;
      case 'special':
        tone(320, 960, 0.22, 'sawtooth', 0.09);
        tone(640, 160, 0.26, 'square', 0.07, 0.08);
        noise(0.25, 0.14, 3000, 0.05);
        break;
      case 'zombie':
        tone(140, 68, 0.18, 'sawtooth', 0.09);
        break;
      case 'explosion':
        noise(0.42, 0.26, 750);
        tone(130, 28, 0.38, 'sawtooth', 0.18);
        break;
      case 'hit':
        noise(0.11, 0.16, 1200);
        tone(200, 75, 0.12, 'sawtooth', 0.11);
        break;
      case 'turbo':
        tone(300, 1100, 0.25, 'triangle', 0.1);
        break;
      case 'reload':
        tone(650, 420, 0.05, 'square', 0.05);
        tone(480, 880, 0.07, 'square', 0.05, 0.08);
        break;
      case 'match':
      case 'score':
        tone(523.25, 523.25, 0.08, 'triangle', 0.09);
        tone(659.25, 659.25, 0.12, 'triangle', 0.09, 0.06);
        break;
      case 'goal':
        // Stadium horn + crowd cheer burst
        tone(261.63, 261.63, 0.45, 'sawtooth', 0.08);
        tone(329.63, 329.63, 0.45, 'sawtooth', 0.07);
        tone(392.0, 392.0, 0.45, 'sawtooth', 0.07);
        noise(0.9, 0.14, 1800, 0.08);
        break;
      case 'crowd':
        noise(0.65, 0.11, 1400);
        break;
      case 'gameover':
        tone(330, 260, 0.18, 'sawtooth', 0.09, 0);
        tone(260, 180, 0.2, 'sawtooth', 0.09, 0.16);
        tone(180, 95, 0.4, 'sawtooth', 0.1, 0.34);
        break;
      case 'win':
        tone(523.25, 523.25, 0.12, 'triangle', 0.12, 0);
        tone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.1);
        tone(783.99, 783.99, 0.14, 'triangle', 0.12, 0.2);
        tone(1046.5, 1046.5, 0.38, 'triangle', 0.14, 0.32);
        noise(0.6, 0.09, 2600, 0.25);
        break;
    }
  } catch {
    // Ignore audio errors
  }
}

export class GameMusicLoop {
  private timerId: number | null = null;
  private step = 0;

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  start(mode: 'action' | 'race' | 'battle' | 'sports' = 'action'): void {
    this.stop();
    if (!globalSoundEnabled) return;

    const presets = {
      action: { bpm: 138, bass: [110, 110, 130.81, 110, 146.83, 130.81, 98, 110], lead: [440, 523.25, 659.25, 587.33] },
      race: { bpm: 146, bass: [130.81, 130.81, 164.81, 146.83, 196, 164.81, 146.83, 130.81], lead: [523.25, 659.25, 783.99, 659.25] },
      battle: { bpm: 130, bass: [98, 98, 116.54, 98, 130.81, 116.54, 87.31, 98], lead: [392, 466.16, 523.25, 392] },
      sports: { bpm: 120, bass: [146.83, 196, 220, 196, 146.83, 164.81, 196, 220], lead: [587.33, 659.25, 783.99, 587.33] },
    };

    const cfg = presets[mode];
    const stepMs = (60 / cfg.bpm / 2) * 1000;
    this.step = 0;

    this.timerId = window.setInterval(() => {
      if (!globalSoundEnabled) {
        this.stop();
        return;
      }
      const ctx = getAudioContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const idx = this.step;

      // Kick drum
      if (idx % 2 === 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.13);
      }

      // Driving bass
      const bFreq = cfg.bass[idx % cfg.bass.length];
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(bFreq, now);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(460, now);
      bGain.gain.setValueAtTime(0.032, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + stepMs / 1000);
      bOsc.connect(filt); filt.connect(bGain); bGain.connect(ctx.destination);
      bOsc.start(now); bOsc.stop(now + stepMs / 1000 + 0.02);

      // Lead pulse
      if (idx % 4 === 0 || idx % 8 === 3) {
        const lFreq = cfg.lead[Math.floor(idx / 2) % cfg.lead.length];
        const lOsc = ctx.createOscillator();
        const lGain = ctx.createGain();
        lOsc.type = 'triangle';
        lOsc.frequency.setValueAtTime(lFreq, now);
        lGain.gain.setValueAtTime(0.022, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + (stepMs / 1000) * 1.4);
        lOsc.connect(lGain); lGain.connect(ctx.destination);
        lOsc.start(now); lOsc.stop(now + (stepMs / 1000) * 1.5);
      }

      this.step++;
    }, stepMs);
  }
}

export const gameMusic = new GameMusicLoop();

export class TrackPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private progressId: number | null = null;

  stop(): void {
    if (this.timerId !== null) { window.clearInterval(this.timerId); this.timerId = null; }
    if (this.progressId !== null) { window.clearInterval(this.progressId); this.progressId = null; }
    if (this.ctx) { this.ctx.close().catch(() => {}); this.ctx = null; }
  }

  play(genre: MusicGenre, seconds: number, seed: number, onProgress: (elapsed: number) => void, onEnded: () => void, loop = false): void {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const ctx = AudioCtx ? new AudioCtx() : null;
    const startMs = Date.now();
    const totalMs = Math.max(4, seconds) * 1000;

    this.progressId = window.setInterval(() => {
      const elapsed = Math.min(seconds, (Date.now() - startMs) / 1000);
      onProgress(elapsed);
      if (!loop && Date.now() - startMs >= totalMs) {
        this.stop();
        onEnded();
      }
    }, 150);

    if (!ctx) return;
    this.ctx = ctx;
    const preset = GENRE_PRESETS[genre] ?? GENRE_PRESETS.Afrobeat;
    const stepMs = (60 / preset.bpm / 4) * 1000;
    let step = 0;

    const triggerStep = () => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      const now = this.ctx.currentTime;
      const pos = step % 16;

      if (preset.kickSteps.includes(pos)) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.17);
      }

      if (preset.snareSteps.includes(pos)) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.1);
      }

      const val = ((seed + step * 7 + (step >> 2) * 3) * 13) % 10;
      if (val < 6) {
        const freq = preset.scale[(seed + step * 5) % preset.scale.length];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = preset.wave;
        osc.frequency.setValueAtTime(freq, now);
        const peak = preset.wave === 'sawtooth' || preset.wave === 'square' ? 0.03 : 0.065;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (stepMs / 1000) * 1.4);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + (stepMs / 1000) * 1.5);
      }
      step++;
    };

    triggerStep();
    this.timerId = window.setInterval(triggerStep, stepMs);
  }
}

export function speakText(text: string, langCode: string = 'pt-PT', rate: number = 1, pitch: number = 1): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langCode;
    utter.rate = Math.max(0.6, Math.min(1.6, rate));
    utter.pitch = Math.max(0.7, Math.min(1.4, pitch));
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}
