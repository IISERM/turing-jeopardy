import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';
import { FinalJeopardyHostControls } from './FinalJeopardyHostControls';
import { ClueAdjudicationCard } from './ClueAdjudicationCard';
import { HostBuzzerBar } from './HostBuzzerBar';

interface AdjudicatorPanelProps {
  buzzer: UseBuzzerResult;
  buzzedBoardTeamId?: string | null;
}

export const AdjudicatorPanel: React.FC<AdjudicatorPanelProps> = ({
  buzzer,
  buzzedBoardTeamId,
}) => {
  const { currentRound, activeClue } = useGameStore();

  // Final Jeopardy Mode
  if (currentRound === 'final') {
    return <FinalJeopardyHostControls />;
  }

  // Idle State (No clue open)
  if (!activeClue) {
    return (
      <div className="flex flex-col gap-4">
        <HostBuzzerBar buzzer={buzzer} />
        <div
          className="flex items-center justify-between"
          style={{
            background: 'var(--host-surface-1)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--host-card-padding)',
          }}
        >
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              No Active Clue
            </h3>
            <p className="text-xs mt-1" style={{ color: 'var(--host-text-subtle)' }}>
              Select a tile from the Board Matrix above to open clue &amp; adjudication.
            </p>
          </div>
          <span className="text-[10px] font-semibold px-3 py-1 rounded-full tracking-wide uppercase bg-blue-500/15 text-blue-300">
            Board Ready
          </span>
        </div>
      </div>
    );
  }

  // Active Clue Adjudication Mode
  return (
    <div className="flex flex-col gap-4">
      <HostBuzzerBar buzzer={buzzer} />
      <ClueAdjudicationCard buzzedTeamId={buzzedBoardTeamId} />
    </div>
  );
};
