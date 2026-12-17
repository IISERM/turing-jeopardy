import React, { useEffect } from 'react';
import { registerAudioRole, useGameStore } from '../../store/useGameStore';
import { useBuzzer } from '../../hooks/useBuzzer';
import { BoardGrid } from './BoardGrid';
import { ClueModal } from './ClueModal';
import { FinalJeopardyStage } from './FinalJeopardyStage';
import { ScoreboardDock } from './ScoreboardDock';
import { StageBuzzerBanner } from './StageBuzzerBanner';
import { StageJoinQrModal } from './StageJoinQrModal';

export const StageView: React.FC = () => {
  const { currentRound, activeClue, qrJoinUrl } = useGameStore();
  const { buzzedTeam, buzzQueue, roundState, connectedTeams } = useBuzzer();

  // Claim stage role (routes audio to Host when open; falls back standalone) and sync state
  useEffect(() => {
    const cleanupAudio = registerAudioRole('stage');
    const ch = new BroadcastChannel('turing_jeopardy_sync');
    ch.postMessage({ type: 'REQUEST_FULL_SYNC' });
    return () => {
      cleanupAudio();
      ch.close();
    };
  }, []);

  return (
    /*
     * Strict 100vh shell — NO header banner during gameplay.
     * Layout: [Board flex-1 min-h-0] + [Dock h-24 shrink-0]
     * overflow-hidden on every layer prevents any scroll / overflow.
     */
    <div
      data-theme="stage"
      className="theme-stage w-screen h-screen overflow-hidden flex flex-col select-none"
      style={{ background: 'var(--color-studio-black)', fontFamily: 'var(--font-display)' }}
    >
      {/* ── Main Stage Area: fills all remaining height after the dock ── */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {currentRound === 'final' ? <FinalJeopardyStage /> : <BoardGrid key={currentRound} />}
      </main>

      {/* ── Active Clue / Daily Double Overlay Modal ── */}
      <ClueModal
        buzzedTeam={buzzedTeam}
        buzzQueue={buzzQueue}
        roundState={roundState}
      />

      {/* ── Stage Buzzer Banner when no clue modal is open ── */}
      {!activeClue && (buzzedTeam || roundState === 'OPEN') && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-30 w-full max-w-4xl px-6 flex justify-center pointer-events-none">
          <StageBuzzerBanner
            buzzedTeam={buzzedTeam}
            buzzQueue={buzzQueue}
            roundState={roundState}
          />
        </div>
      )}

      {/* ── Player Join QR Code Modal (toggled from Host Console) ── */}
      <StageJoinQrModal joinUrl={qrJoinUrl} connectedCount={connectedTeams.length} />

      {/* ── Persistent Bottom Scoreboard Dock (fixed height, never shrinks) ── */}
      <ScoreboardDock />
    </div>
  );
};
