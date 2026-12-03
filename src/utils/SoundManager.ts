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
  buzz: { src: '/audio/buzz.mp3' },
};

const BG_MUSIC_KEYS: SoundEffectKey[] = ['intro_theme', 'final_think'];

class SoundManager {
  private audioElements: Partial<Record<SoundEffectKey, HTMLAudioElement>> = {};
  private audioCtx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private masterVolume = 0.85;
  private isMuted = false;
  private activeOscillators: OscillatorNode[] = [];
  private activeGainNodes: GainNode[] = [];
  private bgOscillators: OscillatorNode[] = [];
  private bgGainNodes: GainNode[] = [];
  private activeTimeouts: ReturnType<typeof setTimeout>[] = [];
  private playSessionId = 0;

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
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (!this.masterGainNode && this.audioCtx) {
      this.masterGainNode = this.audioCtx.createGain();
      this.masterGainNode.connect(this.audioCtx.destination);
      this.updateMasterGain();
    }
    if (this.audioCtx.state === 'suspended' && !this.isMuted && this.masterVolume > 0.01) {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private updateMasterGain() {
    if (!this.masterGainNode || !this.audioCtx) return;
    const effectiveVolume = this.isMuted || this.masterVolume <= 0.01 ? 0 : this.masterVolume;
    this.masterGainNode.gain.cancelScheduledValues(0);
    this.masterGainNode.gain.setValueAtTime(effectiveVolume, this.audioCtx.currentTime);

    if (effectiveVolume <= 0) {
      if (this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    } else {
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }
  }

  public setVolume(volume: number, muted: boolean) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.isMuted = muted || this.masterVolume <= 0.01;

    const effectiveVolume = this.isMuted ? 0 : this.masterVolume;
    Object.values(this.audioElements).forEach((audio) => {
      if (audio) {
        audio.volume = effectiveVolume;
      }
    });

    this.updateMasterGain();
  }

  public stopAll() {
    this.playSessionId++;

    // Pause, rewind, and zero all HTML5 audio elements
    Object.values(this.audioElements).forEach((audio) => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      }
    });

    // Clear all scheduled timers
    this.activeTimeouts.forEach((id) => clearTimeout(id));
    this.activeTimeouts = [];

    // Stop and disconnect all active synth oscillators
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop(0);
      } catch {}
      try {
        osc.disconnect();
      } catch {}
    });
    this.activeOscillators = [];
    this.bgOscillators = [];

    // Zero and disconnect all note gain nodes
    this.activeGainNodes.forEach((gain) => {
      try {
        gain.gain.cancelScheduledValues(0);
        gain.gain.setValueAtTime(0, 0);
        gain.disconnect();
      } catch {}
    });
    this.activeGainNodes = [];
    this.bgGainNodes = [];

    // Completely zero master gain and suspend AudioContext
    if (this.masterGainNode && this.audioCtx) {
      this.masterGainNode.gain.cancelScheduledValues(0);
      this.masterGainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
      if (this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    }
  }

  /** Pause any active background music audio elements and DOM <audio> tags */
  public pauseBackgroundMusic() {
    BG_MUSIC_KEYS.forEach((key) => {
      const audio = this.audioElements[key];
      if (audio && !audio.paused) {
        audio.pause();
      }
    });

    if (typeof document !== 'undefined') {
      document.querySelectorAll('audio').forEach((el) => {
        if (!el.paused) {
          el.pause();
        }
      });
    }

    this.bgOscillators.forEach((osc) => {
      try {
        osc.stop(0);
      } catch {}
      try {
        osc.disconnect();
      } catch {}
    });
    this.bgOscillators = [];

    this.bgGainNodes.forEach((gain) => {
      try {
        gain.gain.cancelScheduledValues(0);
        gain.gain.setValueAtTime(0, 0);
        gain.disconnect();
      } catch {}
    });
    this.bgGainNodes = [];
  }

  public play(key: SoundEffectKey, stopAllFirst = false) {
    if (stopAllFirst) this.stopAll();
    if (this.isMuted || this.masterVolume <= 0.01) return;

    const currentSession = this.playSessionId;
    const audio = this.audioElements[key];

    if (audio) {
      audio.volume = this.isMuted ? 0 : this.masterVolume;
      audio.currentTime = 0;
      audio.play().catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (this.playSessionId !== currentSession) return;
        if (this.isMuted || this.masterVolume <= 0.01) return;

        this.playSynthFallback(key, currentSession);
      });
    } else {
      this.playSynthFallback(key, currentSession);
    }
  }

  private playSynthFallback(key: SoundEffectKey, sessionId?: number) {
    if (sessionId !== undefined && sessionId !== this.playSessionId) return;
    if (this.isMuted || this.masterVolume <= 0.01) return;

    const ctx = this.getAudioContext();
    if (!ctx || !this.masterGainNode) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const noteBaseGain = 0.35;

    const playTone = (
      freq: number,
      startOffset: number,
      dur: number,
      type: OscillatorType = 'sine'
    ) => {
      if (sessionId !== undefined && sessionId !== this.playSessionId) return;
      if (!ctx || !this.masterGainNode) return;
      if (this.isMuted || this.masterVolume <= 0.01) return;

      const start = now + startOffset;
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      noteGain.gain.setValueAtTime(noteBaseGain, start);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(noteGain);
      noteGain.connect(this.masterGainNode);

      this.activeOscillators.push(osc);
      this.activeGainNodes.push(noteGain);
      if (BG_MUSIC_KEYS.includes(key)) {
        this.bgOscillators.push(osc);
        this.bgGainNodes.push(noteGain);
      }

      osc.onended = () => {
        const oIdx = this.activeOscillators.indexOf(osc);
        if (oIdx !== -1) this.activeOscillators.splice(oIdx, 1);
        const gIdx = this.activeGainNodes.indexOf(noteGain);
        if (gIdx !== -1) this.activeGainNodes.splice(gIdx, 1);
        try {
          osc.disconnect();
        } catch {}
        try {
          noteGain.disconnect();
        } catch {}
      };

      osc.start(start);
      osc.stop(start + dur);
    };

    switch (key) {
      case 'tile_select':
        playTone(587.33, 0, 0.12, 'triangle');
        playTone(880, 0.07, 0.18, 'triangle');
        break;
      case 'category_reveal':
        playTone(330, 0, 0.15, 'sine');
        playTone(440, 0.08, 0.2, 'sine');
        break;
      case 'daily_double':
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
          playTone(f, i * 0.11, 0.2, 'sawtooth')
        );
        break;
      case 'correct':
        playTone(523.25, 0, 0.12, 'triangle');
        playTone(659.25, 0.1, 0.12, 'triangle');
        playTone(783.99, 0.2, 0.12, 'triangle');
        playTone(1046.5, 0.3, 0.35, 'triangle');
        break;
      case 'wrong':
        playTone(130.81, 0, 0.45, 'sawtooth');
        playTone(123.47, 0, 0.45, 'sawtooth');
        break;
      case 'timer_tick':
        playTone(1000, 0, 0.05, 'square');
        break;
      case 'times_up':
        playTone(220, 0, 0.25, 'sawtooth');
        playTone(196, 0.22, 0.25, 'sawtooth');
        playTone(146.83, 0.44, 0.5, 'sawtooth');
        break;
      case 'intro_theme':
      case 'final_think':
        [523.25, 392, 440, 349.23].forEach((f, i) =>
          playTone(f, i * 0.25, 0.22, 'triangle')
        );
        break;
      case 'buzz':
        playTone(659.25, 0, 0.14, 'square');
        playTone(987.77, 0.06, 0.26, 'triangle');
        break;
    }
  }
}

export const soundManager = new SoundManager();
