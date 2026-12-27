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
    return <FinalJeopardyHostControls buzzer={buzzer} />;
  }

  // Idle State (No clue open)
  if (!activeClue) {
    return (
      <div className="flex flex-col gap-4">
        <HostBuzzerBar buzzer={buzzer} />
        <div
          style={{
            background: 'var(--host-surface-1)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--host-card-padding)',
          }}
        >
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            No Clue Selected
          </h3>
          <p className="text-xs mt-1" style={{ color: 'var(--host-text-subtle)' }}>
            Click a tile above to open a clue.
          </p>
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
