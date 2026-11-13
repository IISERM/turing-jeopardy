import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { Volume2, VolumeX, Music, Square } from 'lucide-react';

interface SoundPad {
  hotkey: string;
  key: SoundEffectKey;
  label: string;
  accentColor: string;
}

const SOUND_PADS: SoundPad[] = [
  { hotkey: '1', key: 'intro_theme',      label: 'Intro Theme',     accentColor: '#60A5FA' },
  { hotkey: '2', key: 'category_reveal',  label: 'Cat Whoosh',      accentColor: '#818CF8' },
  { hotkey: '3', key: 'tile_select',      label: 'Tile Chime',      accentColor: '#38BDF8' },
  { hotkey: '4', key: 'daily_double',     label: 'Daily Double',    accentColor: '#F59E0B' },
  { hotkey: '5', key: 'timer_tick',       label: 'Timer Tick',      accentColor: '#94A3B8' },
  { hotkey: '6', key: 'correct',          label: 'Correct Ding',    accentColor: '#10B981' },
  { hotkey: '7', key: 'wrong',            label: 'Wrong Buzz',      accentColor: '#F43F5E' },
  { hotkey: '8', key: 'final_think',      label: '30s Think Music', accentColor: '#A78BFA' },
];

export const SoundboardDeck: React.FC = () => {
  const { masterVolume, isMuted, triggerSfx, stopAllSfx, setAudioConfig } = useGameStore();

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-3"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4" style={{ color: '#60A5FA' }} />
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: '#60A5FA', fontFamily: 'var(--font-display)' }}
          >
            SFX Soundboard
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={stopAllSfx}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-colors"
            style={{
              background: 'rgba(244,63,94,0.12)',
              border: '1px solid var(--color-deduct)',
              color: 'var(--color-deduct)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(244,63,94,0.25)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(244,63,94,0.12)')}
          >
            <Square className="w-3 h-3 fill-current" /> Stop Audio
          </button>

          <button
            onClick={() => setAudioConfig(masterVolume, !isMuted)}
            className="p-1.5 rounded transition-colors"
            style={{
              background: isMuted ? 'rgba(244,63,94,0.15)' : 'var(--color-neutral-btn)',
              border: `1px solid ${isMuted ? 'var(--color-deduct)' : 'var(--color-host-hairline)'}`,
              color: isMuted ? 'var(--color-deduct)' : '#60A5FA',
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
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setAudioConfig(val, val <= 0.01);
            }}
            className="w-24 cursor-pointer accent-blue-400"
            title={`Volume: ${Math.round((isMuted ? 0 : masterVolume) * 100)}%`}
          />
        </div>
      </div>

      {/* 8-Pad Grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {SOUND_PADS.map((pad) => (
          <button
            key={pad.key}
            onClick={() => triggerSfx(pad.key)}
            className="flex items-center justify-between px-2.5 py-2 rounded text-left transition-colors group"
            style={{
              background: 'var(--color-host-canvas)',
              border: `1px solid ${pad.accentColor}33`,
              color: pad.accentColor,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = `${pad.accentColor}18`;
              (e.currentTarget as HTMLButtonElement).style.borderColor = pad.accentColor;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-host-canvas)';
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${pad.accentColor}33`;
            }}
          >
            <span className="text-xs font-bold truncate">{pad.label}</span>
            <kbd
              className="ml-1 px-1.5 py-0.5 text-[10px] rounded shrink-0"
              style={{
                background: 'var(--color-host-panel)',
                border: '1px solid var(--color-host-hairline)',
                color: '#64748B',
                fontFamily: 'var(--font-display)',
              }}
            >
              {pad.hotkey}
            </kbd>
          </button>
        ))}
      </div>
    </div>
  );
};
