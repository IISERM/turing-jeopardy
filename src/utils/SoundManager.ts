import { SoundEffectKey } from '../types/game';

interface SoundConfig {
  src: string;
  loop?: boolean;
}

const SOUND_MAP: Record<SoundEffectKey, SoundConfig> = {
  intro_theme: { src: '/audio/intro_theme.mp3', loop: true },
  category_reveal: { src: '/audio/category_reveal.mp3' },
  tile_select: { src: '/audio/tile_select.mp3' },
  daily_double: { src: '/audio/daily_double.mp3' },
  timer_tick: { src: '/audio/timer_tick.mp3' },
  times_up: { src: '/audio/times_up.mp3' },
  correct: { src: '/audio/correct.mp3' },
  wrong: { src: '/audio/wrong.mp3' },
  final_think: { src: '/audio/final_think.mp3', loop: false },
};

class SoundManager {
  private audioElements: Partial<Record<SoundEffectKey, HTMLAudioElement>> = {};
  private audioCtx: AudioContext | null = null;
  private masterVolume = 0.8;
  private isMuted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      (Object.keys(SOUND_MAP) as SoundEffectKey[]).forEach((key) => {
        const audio = new Audio(SOUND_MAP[key].src);
        audio.loop = !!SOUND_MAP[key].loop;
        audio.preload = 'auto';
        this.audioElements[key] = audio;
      });
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public setVolume(volume: number, muted: boolean) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.isMuted = muted;
    Object.values(this.audioElements).forEach((audio) => {
      if (audio) {
        audio.volume = this.isMuted ? 0 : this.masterVolume;
      }
    });
  }

  public play(key: SoundEffectKey, stopAllFirst = false) {
    if (stopAllFirst) this.stopAll();
    if (this.isMuted || this.masterVolume <= 0) return;

    const audio = this.audioElements[key];
    if (audio) {
      audio.volume = this.masterVolume;
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Fallback to synthesized Web Audio cue if custom MP3 is missing or blocked
        this.playSynthFallback(key);
      });
    } else {
      this.playSynthFallback(key);
    }
  }

  public stopAll() {
    Object.values(this.audioElements).forEach((audio) => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
  }

  // Zero-dependency Web Audio API synthesizer fallback if MP3s aren't in /public/audio yet
  private playSynthFallback(key: SoundEffectKey) {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    const vol = this.masterVolume * 0.35;

    const playTone = (freq: number, start: number, dur: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      noteGain.gain.setValueAtTime(vol, start);
      noteGain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(noteGain);
      noteGain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    switch (key) {
      case 'tile_select':
        playTone(587.33, now, 0.12, 'triangle');
        playTone(880, now + 0.07, 0.18, 'triangle');
        break;
      case 'category_reveal':
        playTone(330, now, 0.15, 'sine');
        playTone(440, now + 0.08, 0.2, 'sine');
        break;
      case 'daily_double':
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
          playTone(f, now + i * 0.11, 0.2, 'sawtooth')
        );
        break;
      case 'correct':
        playTone(523.25, now, 0.12, 'triangle');
        playTone(659.25, now + 0.1, 0.12, 'triangle');
        playTone(783.99, now + 0.2, 0.12, 'triangle');
        playTone(1046.5, now + 0.3, 0.35, 'triangle');
        break;
      case 'wrong':
        playTone(130.81, now, 0.45, 'sawtooth');
        playTone(123.47, now, 0.45, 'sawtooth');
        break;
      case 'timer_tick':
        playTone(1000, now, 0.05, 'square');
        break;
      case 'times_up':
        playTone(220, now, 0.25, 'sawtooth');
        playTone(196, now + 0.22, 0.25, 'sawtooth');
        playTone(146.83, now + 0.44, 0.5, 'sawtooth');
        break;
      case 'intro_theme':
      case 'final_think':
        [523.25, 392, 440, 349.23].forEach((f, i) =>
          playTone(f, now + i * 0.25, 0.22, 'triangle')
        );
        break;
    }
  }
}

export const soundManager = new SoundManager();
