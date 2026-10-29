import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { Volume2, VolumeX, Music, Square } from 'lucide-react';

interface SoundPad {
  hotkey: string;
  key: SoundEffectKey;
  label: string;
  accent: string;
}

const SOUND_PADS: SoundPad[] = [
  { hotkey: '1', key: 'intro_theme', label: 'Intro Theme', accent: 'border-cyan-500/40 text-cyan-300' },
  { hotkey: '2', key: 'category_reveal', label: 'Cat Whoosh', accent: 'border-indigo-500/40 text-indigo-300' },
  { hotkey: '3', key: 'tile_select', label: 'Tile Chime', accent: 'border-sky-500/40 text-sky-300' },
  { hotkey: '4', key: 'daily_double', label: 'Daily Double', accent: 'border-amber-500/40 text-amber-300' },
  { hotkey: '5', key: 'timer_tick', label: 'Timer Tick', accent: 'border-slate-500/40 text-slate-300' },
  { hotkey: '6', key: 'correct', label: 'Correct Ding', accent: 'border-emerald-500/40 text-emerald-300' },
  { hotkey: '7', key: 'wrong', label: 'Wrong Buzz', accent: 'border-rose-500/40 text-rose-300' },
  { hotkey: '8', key: 'final_think', label: '30s Think Music', accent: 'border-purple-500/40 text-purple-300' },
];

export const SoundboardDeck: React.FC = () => {
  const { masterVolume, isMuted, triggerSfx, stopAllSfx, setAudioConfig } = useGameStore();

  return (
    <div className="flex flex-col gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-cyan-400">
            SFX SOUNDBOARD (HOTKEYS 1–8)
          </h3>
        </div>

        {/* Master Volume & Stop All */}
        <div className="flex items-center gap-3">
          <button
            onClick={stopAllSfx}
            className="px-2.5 py-1 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold flex items-center gap-1 transition"
          >
            <Square className="w-3 h-3 fill-current" /> Stop Audio
          </button>

          <button
            onClick={() => setAudioConfig(masterVolume, !isMuted)}
            className={`p-1.5 rounded border transition ${
              isMuted
                ? 'bg-rose-950 border-rose-500 text-rose-400'
                : 'bg-slate-800 border-slate-700 text-cyan-400'
            }`}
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
            onChange={(e) => setAudioConfig( parseFloat(e.target.value), false)}
            className="w-24 accent-cyan-400 cursor-pointer"
            title={`Volume: ${Math.round(masterVolume * 100)}%`}
          />
        </div>
      </div>

      {/* 8-Pad Instant Trigger Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SOUND_PADS.map((pad) => (
          <button
            key={pad.key}
            onClick={() => triggerSfx(pad.key)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800/90 border ${pad.accent} transition group text-left`}
          >
            <span className="text-xs font-bold truncate">{pad.label}</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 border border-slate-700 rounded text-slate-400 group-hover:text-white">
              [{pad.hotkey}]
            </kbd>
          </button>
        ))}
      </div>
    </div>
  );
};
