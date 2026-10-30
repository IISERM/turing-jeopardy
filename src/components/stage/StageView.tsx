import React, { useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { BoardGrid } from './BoardGrid';
import { ClueModal } from './ClueModal';
import { FinalJeopardyStage } from './FinalJeopardyStage';
import { ScoreboardDock } from './ScoreboardDock';

export const StageView: React.FC = () => {
  const { currentRound } = useGameStore();

  // Request fresh state from Host when Projector Stage window first opens
  useEffect(() => {
    const ch = new BroadcastChannel('turing_jeopardy_sync');
    ch.postMessage({ type: 'REQUEST_FULL_SYNC' });
    return () => ch.close();
  }, []);

  return (
    /*
     * Strict 100vh shell — NO header banner during gameplay.
     * Layout: [Board flex-1 min-h-0] + [Dock h-24 shrink-0]
     * overflow-hidden on every layer prevents any scroll / overflow.
     */
    <div
      className="w-screen h-screen overflow-hidden flex flex-col select-none"
      style={{ background: 'var(--color-studio-black)', fontFamily: 'var(--font-display)' }}
    >
      {/* ── Main Stage Area: fills all remaining height after the dock ── */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {currentRound === 'final' ? <FinalJeopardyStage /> : <BoardGrid />}
      </main>

      {/* ── Active Clue / Daily Double Overlay Modal ── */}
      <ClueModal />

      {/* ── Persistent Bottom Scoreboard Dock (fixed height, never shrinks) ── */}
      <ScoreboardDock />
    </div>
  );
};
