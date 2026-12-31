import { SoundEffectKey } from '../types/game';

interface SoundConfig {
  src?: string;
  loop?: boolean;
  /** Relative gain multiplier (0..1) to normalize perceived loudness across clips. */
  gain?: number;
  /** Allow overlapping playback via cloned audio elements (for rapid one-shot SFX). */
  polyphonic?: boolean;
  /** Pre-decode into a Web Audio AudioBuffer for near-zero-latency triggering. */
  lowLatency?: boolean;
  /** Temporarily disabled or held back until asset is provided. */
  disabled?: boolean;
}

const SOUND_MAP: Record<SoundEffectKey, SoundConfig> = {
  intro_theme:      { loop: true, disabled: true },
  category_reveal:  { src: '/audio/category-reveal.mp3', gain: 0.85, polyphonic: true },
  tile_select:      { src: '/audio/clue-open.mp3', gain: 1.0, polyphonic: true },
  daily_double:     { src: '/audio/daily-double.mp3', gain: 0.75, polyphonic: true },
  timer_tick:       { src: '/audio/10-sec-timer.mp3', gain: 0.75 },
  times_up:         { gain: 0.75 },
  correct:          { src: '/audio/correct.mp3', gain: 0.65, polyphonic: true },
  wrong:            { src: '/audio/wrong.mp3', gain: 0.9, polyphonic: true },
  final_think:      { src: '/audio/40-sec-timer.mp3', loop: false, gain: 0.75 },
  final_transition: { src: '/audio/final-jeopardy-transition.mp3', gain: 0.85 },
  buzz:             { src: '/audio/buzzer.mp3', gain: 0.35, polyphonic: true, lowLatency: true },
};

const BG_MUSIC_KEYS: SoundEffectKey[] = ['intro_theme', 'final_think'];

interface ActiveClone {
  key: SoundEffectKey;
  el: HTMLAudioElement;
}

class SoundManager {
  private audioElements: Partial<Record<SoundEffectKey, HTMLAudioElement>> = {};
  private audioBuffers: Partial<Record<SoundEffectKey, AudioBuffer>> = {};
  private bufferFetchPromises: Partial<Record<SoundEffectKey, Promise<void>>> = {};
  private activeClones: ActiveClone[] = [];
  private audioCtx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private masterVolume = 0.85;
  private isMuted = false;
  private activeOscillators: OscillatorNode[] = [];
  private activeGainNodes: GainNode[] = [];
  private bgOscillators: OscillatorNode[] = [];
  private bgGainNodes: GainNode[] = [];
  private playSessionId = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      (Object.keys(SOUND_MAP) as SoundEffectKey[]).forEach((key) => {
        const cfg = SOUND_MAP[key];
        if (!cfg.src || cfg.disabled) return;
        const audio = new Audio(cfg.src);
        audio.loop = !!cfg.loop;
        audio.preload = 'auto';
        this.audioElements[key] = audio;
        if (cfg.lowLatency) {
          this.preloadBuffer(key, cfg.src);
        }
      });
    }
  }

  private preloadBuffer(key: SoundEffectKey, src: string) {
    if (this.audioBuffers[key] || this.bufferFetchPromises[key]) return;
    this.bufferFetchPromises[key] = fetch(src)
      .then((res) => res.arrayBuffer())
      .then((arrayBuffer) => {
        const ctx = this.getAudioContext();
        if (!ctx) return;
        return ctx.decodeAudioData(arrayBuffer).then((decoded) => {
          this.audioBuffers[key] = decoded;
        });
      })
      .catch(() => {
        delete this.bufferFetchPromises[key];
      });
  }

  private playBuffer(key: SoundEffectKey, buffer: AudioBuffer, startOffsetSec: number): boolean {
    const ctx = this.getAudioContext();
    if (!ctx || !this.masterGainNode) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(SOUND_MAP[key]?.gain ?? 1, ctx.currentTime);
    source.connect(gainNode);
    gainNode.connect(this.masterGainNode);
    source.onended = () => {
      try {
        source.disconnect();
      } catch {}
      try {
        gainNode.disconnect();
      } catch {}
    };
    source.start(0, Math.max(0, startOffsetSec));
    return true;
  }

  private getEffectiveVolume(key?: SoundEffectKey): number {
    if (this.isMuted || this.masterVolume <= 0.01) return 0;
    const gain = key ? (SOUND_MAP[key]?.gain ?? 1) : 1;
    return Math.max(0, Math.min(1, this.masterVolume * gain));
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
    }
    this.updateMasterGain();
    return this.audioCtx;
  }

  private updateMasterGain() {
    if (!this.masterGainNode || !this.audioCtx) return;
    const effectiveVolume = this.getEffectiveVolume();
    this.masterGainNode.gain.cancelScheduledValues(0);
    this.masterGainNode.gain.setValueAtTime(effectiveVolume, this.audioCtx.currentTime);

    if (effectiveVolume <= 0) {
      if (this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    } else if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  private seekAndPlay(
    audio: HTMLAudioElement,
    key: SoundEffectKey,
    offsetSec: number,
    sessionId: number
  ) {
    audio.volume = this.getEffectiveVolume(key);

    const startPlayback = () => {
      if (this.playSessionId !== sessionId) return;
      if (this.isMuted || this.masterVolume <= 0.01) return;
      audio.play().catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (this.playSessionId !== sessionId) return;
        if (this.isMuted || this.masterVolume <= 0.01) return;
        this.playSynthFallback(key, sessionId);
      });
    };

    if (offsetSec <= 0) {
      audio.currentTime = 0;
      startPlayback();
      return;
    }

    // Seeking before metadata loads can be ignored; mute briefly until loadedmetadata seeks.
    if (audio.readyState >= 1) {
      audio.currentTime = offsetSec;
      startPlayback();
    } else {
      audio.volume = 0;
      const onMeta = () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        if (this.playSessionId !== sessionId) return;
        audio.currentTime = Math.min(offsetSec, audio.duration || offsetSec);
        audio.volume = this.getEffectiveVolume(key);
      };
      audio.addEventListener('loadedmetadata', onMeta, { once: true });
      startPlayback();
    }
  }

  private stopElement(audio: HTMLAudioElement) {
    audio.pause();
    audio.currentTime = 0;
  }

  private clearNodes(oscillators: OscillatorNode[], gains: GainNode[]) {
    oscillators.forEach((osc) => {
      try {
        osc.stop(0);
      } catch {}
      try {
        osc.disconnect();
      } catch {}
    });
    gains.forEach((gain) => {
      try {
        gain.gain.cancelScheduledValues(0);
        gain.gain.setValueAtTime(0, 0);
        gain.disconnect();
      } catch {}
    });
  }

  public setVolume(volume: number, muted: boolean) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.isMuted = muted || this.masterVolume <= 0.01;

    (Object.keys(this.audioElements) as SoundEffectKey[]).forEach((key) => {
      const audio = this.audioElements[key];
      if (audio) {
        audio.volume = this.getEffectiveVolume(key);
      }
    });

    this.activeClones.forEach(({ key, el }) => {
      el.volume = this.getEffectiveVolume(key);
    });

    if (typeof document !== 'undefined') {
      const domVolume = this.getEffectiveVolume();
      document.querySelectorAll('audio').forEach((el) => {
        el.volume = domVolume;
      });
    }

    this.updateMasterGain();
  }

  public stopAll() {
    this.playSessionId++;

    Object.values(this.audioElements).forEach((audio) => {
      if (audio) {
        this.stopElement(audio);
        audio.volume = 0;
      }
    });

    this.activeClones.forEach(({ el }) => {
      this.stopElement(el);
      el.volume = 0;
    });
    this.activeClones = [];

    if (typeof document !== 'undefined') {
      document.querySelectorAll('audio').forEach((el) => {
        if (!el.paused) el.pause();
      });
    }

    this.clearNodes(this.activeOscillators, this.activeGainNodes);
    this.activeOscillators = [];
    this.bgOscillators = [];
    this.activeGainNodes = [];
    this.bgGainNodes = [];

    if (this.masterGainNode && this.audioCtx) {
      this.masterGainNode.gain.cancelScheduledValues(0);
      this.masterGainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
      if (this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    }
  }

  /** Pause active background music elements and DOM <audio> tags without touching one-shots. */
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

    this.clearNodes(this.bgOscillators, this.bgGainNodes);
    this.bgOscillators = [];
    this.bgGainNodes = [];
  }

  public pause(key: SoundEffectKey) {
    const audio = this.audioElements[key];
    if (audio && !audio.paused) {
      audio.pause();
    }
  }

  public resume(key: SoundEffectKey, fallbackOffsetSec?: number) {
    const cfg = SOUND_MAP[key];
    if (!cfg || cfg.disabled) return;
    if (this.isMuted || this.masterVolume <= 0.01) return;

    const audio = this.audioElements[key];
    if (!audio) return;

    const targetOffset =
      fallbackOffsetSec !== undefined &&
      (audio.currentTime === 0 ||
        audio.ended ||
        Math.abs(audio.currentTime - fallbackOffsetSec) > 0.75)
        ? fallbackOffsetSec
        : audio.currentTime;

    this.seekAndPlay(audio, key, targetOffset, this.playSessionId);
  }

  public stop(key: SoundEffectKey) {
    const audio = this.audioElements[key];
    if (audio) {
      this.stopElement(audio);
    }
    this.activeClones = this.activeClones.filter((entry) => {
      if (entry.key !== key) return true;
      this.stopElement(entry.el);
      return false;
    });
  }

  public play(key: SoundEffectKey, stopAllFirst = false, startOffsetSec = 0) {
    if (stopAllFirst) this.stopAll();

    const cfg = SOUND_MAP[key];
    if (!cfg || cfg.disabled) return;
    if (this.isMuted || this.masterVolume <= 0.01) return;

    if (cfg.lowLatency) {
      const buffer = this.audioBuffers[key];
      if (buffer && this.playBuffer(key, buffer, startOffsetSec)) {
        return;
      }
      if (cfg.src) {
        this.preloadBuffer(key, cfg.src);
      }
    }

    const currentSession = this.playSessionId;
    const baseAudio = this.audioElements[key];

    if (baseAudio) {
      // Clone polyphonic one-shots when already playing so rapid triggers don't clip previous tails.
      if (cfg.polyphonic && !baseAudio.paused && !baseAudio.ended && baseAudio.currentTime > 0) {
        const clone = baseAudio.cloneNode() as HTMLAudioElement;
        const entry: ActiveClone = { key, el: clone };
        const cleanup = () => {
          this.activeClones = this.activeClones.filter((c) => c !== entry);
        };
        clone.addEventListener('ended', cleanup, { once: true });
        clone.addEventListener('error', cleanup, { once: true });
        this.activeClones.push(entry);
        this.seekAndPlay(clone, key, startOffsetSec, currentSession);
        return;
      }

      this.seekAndPlay(baseAudio, key, startOffsetSec, currentSession);
    } else if (!cfg.src) {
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
    const noteBaseGain = 0.35 * (SOUND_MAP[key]?.gain ?? 1);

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
      case 'final_think':
        [523.25, 392, 440, 349.23].forEach((f, i) =>
          playTone(f, i * 0.25, 0.22, 'triangle')
        );
        break;
      case 'intro_theme':
      case 'final_transition':
      case 'buzz':
        break;
    }
  }
}

export const soundManager = new SoundManager();
