import React, { useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { BoardGrid } from './BoardGrid';
import { ClueModal } from './ClueModal';
import { FinalJeopardyStage } from './FinalJeopardyStage';
import { ScoreboardDock } from './ScoreboardDock';
import { Terminal, Radio } from 'lucide-react';

export const StageView: React.FC = () => {
  const { pack, currentRound } = useGameStore();

  // Request fresh state from Host when Projector Stage window first opens
  useEffect(() => {
    const ch = new BroadcastChannel('turing_jeopardy_sync');
    ch.postMessage({ type: 'REQUEST_FULL_SYNC' });
    return () => ch.close();
  }, []);

  return (
    <div className="relative flex flex-col w-screen h-screen overflow-hidden bg-slate-950 text-white select-none">
      {/* Subtle Cyber-Grid Ambient Background */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/50 via-slate-950 to-black z-0" />

      {/* Top Stage Header Bar */}
      <header className="relative z-10 flex items-center justify-between px-8 py-3 border-b border-indigo-500/30 bg-slate-950/90">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-400/40 text-cyan-400">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-black tracking-widest uppercase text-lg md:text-xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-amber-300">
              {pack.title}
            </h1>
            <p className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
              TURING CLUB // IISER MOHALI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="px-3.5 py-1 rounded-full bg-indigo-950/90 border border-indigo-400/40 font-mono font-bold text-xs uppercase tracking-widest text-indigo-300">
            {currentRound === 'round1' && 'ROUND 01 // SINGLE JEOPARDY'}
            {currentRound === 'round2' && 'ROUND 02 // DOUBLE JEOPARDY'}
            {currentRound === 'final' && 'FINAL JEOPARDY'}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            STAGE SYNC
          </div>
        </div>
      </header>

      {/* Main Stage Area */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {currentRound === 'final' ? <FinalJeopardyStage /> : <BoardGrid />}
      </main>

      {/* Active Clue / Daily Double Overlay Modal */}
      <ClueModal />

      {/* Persistent Bottom Scoreboard Dock */}
      <ScoreboardDock />
    </div>
  );
};
