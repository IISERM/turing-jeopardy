import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { MiniGridMirror } from './MiniGridMirror';
import { AdjudicatorPanel } from './AdjudicatorPanel';
import { TeamManagerPanel } from './TeamManagerPanel';
import { SoundboardDeck } from './SoundboardDeck';
import { PackEditorModal } from '../editor/PackEditorModal';
import { ExternalLink, FileJson, Terminal } from 'lucide-react';

const HOTKEY_MAP: Record<string, SoundEffectKey> = {
  '1': 'intro_theme',
  '2': 'category_reveal',
  '3': 'tile_select',
  '4': 'daily_double',
  '5': 'timer_tick',
  '6': 'correct',
  '7': 'wrong',
  '8': 'final_think',
};

export const HostView: React.FC = () => {
  const {
    pack,
    currentRound,
    activeClue,
    setRound,
    triggerSfx,
    toggleTimer,
    tickTimer,
  } = useGameStore();

  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // 1-Second Master Countdown Ticker driven by Host Console
  useEffect(() => {
    if (!activeClue?.timerRunning) return;
    const interval = window.setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [activeClue?.timerRunning, tickTimer]);

  // Global Hotkeys (1-8 for SFX, Spacebar for Timer start/pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (HOTKEY_MAP[e.key]) {
        e.preventDefault();
        triggerSfx(HOTKEY_MAP[e.key]);
      } else if (e.code === 'Space' && activeClue) {
        e.preventDefault();
        toggleTimer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeClue, triggerSfx, toggleTimer]);

  const openProjectorWindow = () => {
    window.open(
      `${window.location.origin}${window.location.pathname}#/stage`,
      'TuringJeopardyStage',
      'width=1280,height=720'
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Operator Navigation Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-slate-900/95 border-b border-slate-800 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/40 text-cyan-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-black text-sm md:text-base uppercase tracking-wider text-white">
              TURING JEOPARDY // HOST OPERATOR CONSOLE
            </h1>
            <p className="text-xs font-mono text-slate-400">
              Active Pack: <span className="text-cyan-300">{pack.title}</span>
            </p>
          </div>
        </div>

        {/* Round Switcher & Stage Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setRound('round1')}
              className={`px-3 py-1 rounded text-xs font-mono font-bold transition ${
                currentRound === 'round1'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Round 1
            </button>
            {pack.round2 && pack.round2.length > 0 && (
              <button
                onClick={() => setRound('round2')}
                className={`px-3 py-1 rounded text-xs font-mono font-bold transition ${
                  currentRound === 'round2'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Round 2
              </button>
            )}
            <button
              onClick={() => setRound('final')}
              className={`px-3 py-1 rounded text-xs font-mono font-bold transition ${
                currentRound === 'final'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Final Jeopardy
            </button>
          </div>

          <button
            onClick={() => setIsEditorOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
          >
            <FileJson className="w-4 h-4 text-amber-400" /> Pack Editor / Load JSON
          </button>

          <button
            onClick={openProjectorWindow}
            className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(6,182,212,0.35)] transition"
          >
            <ExternalLink className="w-4 h-4" /> Launch Projector (/stage)
          </button>
        </div>
      </header>

      {/* Main Operator Dashboard Grid */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 flex flex-col gap-4">
        {/* Top Row: Active Clue Adjudicator */}
        <AdjudicatorPanel />

        {/* Middle Row: Mini-Grid Board Mirror */}
        <MiniGridMirror />

        {/* Bottom Split: Team Score Manager & 1-8 Hotkey SFX Soundboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <TeamManagerPanel />
          <SoundboardDeck />
        </div>
      </main>

      {/* Visual Pack Editor & JSON Loader Modal */}
      {isEditorOpen && <PackEditorModal onClose={() => setIsEditorOpen(false)} />}
    </div>
  );
};
