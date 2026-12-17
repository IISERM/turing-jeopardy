import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { Volume2, VolumeX, Music, Square } from 'lucide-react';

interface SoundPad {
  hotkey: string;
  key: SoundEffectKey;
  label: string;
  accentColor: string;
  disabled?: boolean;
}

const SOUND_PADS: SoundPad[] = [
  { hotkey: '1', key: 'intro_theme',     label: 'Intro Theme',      accentColor: '#60A5FA', disabled: true },
  { hotkey: '2', key: 'category_reveal', label: 'Category Whoosh',  accentColor: '#818CF8' },
  { hotkey: '3', key: 'tile_select',     label: 'Clue Open',        accentColor: '#38BDF8' },
  { hotkey: '4', key: 'daily_double',    label: 'Daily Double',     accentColor: '#F59E0B' },
  { hotkey: '5', key: 'timer_tick',      label: '10s Timer',        accentColor: '#94A3B8' },
  { hotkey: '6', key: 'correct',         label: 'Correct Ding',     accentColor: '#10B981' },
  { hotkey: '7', key: 'wrong',           label: 'Wrong Buzz',       accentColor: '#F43F5E' },
  { hotkey: '8', key: 'final_think',     label: '40s Think Music',  accentColor: '#A78BFA' },
];

export const SoundboardDeck: React.FC = () => {
  const { masterVolume, isMuted, triggerSfx, stopAllSfx, setAudioConfig } = useGameStore();

  return (
    <div
      className="flex flex-col gap-3"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-turing-hotpink" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Soundboard
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={stopAllSfx}
            aria-label="Stop all audio playback"
            title="Emergency stop all audio (Esc)"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors bg-rose-500/15 hover:bg-rose-500/25 text-deduct"
          >
            <Square className="w-3 h-3 fill-current" /> Stop All
          </button>

          <button
            onClick={() => setAudioConfig(masterVolume, !isMuted)}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-pressed={isMuted}
            className="p-2 rounded-full transition-colors"
            style={{
              background: isMuted ? 'rgba(244,63,94,0.18)' : 'var(--host-surface-3)',
              color: isMuted ? 'var(--color-deduct)' : '#FFFFFF',
            }}
            title="Toggle Master Mute"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : masterVolume}
            aria-label="Master Volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((isMuted ? 0 : masterVolume) * 100)}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setAudioConfig(val, val <= 0.01);
            }}
            className="w-24 cursor-pointer accent-turing-hotpink"
            title={`Volume: ${Math.round((isMuted ? 0 : masterVolume) * 100)}%`}
          />
        </div>
      </div>

      {/* 8-Pad Grid */}
      <div className="grid grid-cols-2 gap-2">
        {SOUND_PADS.map((pad) => (
          <button
            key={pad.key}
            disabled={pad.disabled}
            onClick={() => triggerSfx(pad.key)}
            aria-label={pad.disabled ? `${pad.label} (Temporarily disabled)` : `Play ${pad.label} (Hotkey ${pad.hotkey})`}
            aria-keyshortcuts={pad.disabled ? undefined : pad.hotkey}
            title={pad.disabled ? 'Temporarily disabled' : undefined}
            className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-full text-left transition-colors group ${
              pad.disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10'
            }`}
            style={{
              background: 'var(--host-surface-2)',
              color: pad.accentColor,
            }}
          >
            <span className="text-xs font-bold leading-tight">{pad.label}</span>
            <kbd
              className="ml-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-full shrink-0 text-slate-400"
              style={{ background: 'var(--host-surface-1)' }}
            >
              {pad.hotkey}
            </kbd>
          </button>
        ))}
      </div>
    </div>
  );
};
