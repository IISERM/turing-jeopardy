import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { FinalJeopardyHostControls } from './FinalJeopardyHostControls';
import { ClueAdjudicationCard } from './ClueAdjudicationCard';

export const AdjudicatorPanel: React.FC = () => {
  const { currentRound, activeClue } = useGameStore();

  // Final Jeopardy Mode
  if (currentRound === 'final') {
    return <FinalJeopardyHostControls />;
  }

  // Idle State (No clue open)
  if (!activeClue) {
    return (
      <div className="flex items-center justify-between p-4 rounded-lg bg-host-panel border border-host-hairline">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider font-display text-white/90">
            No Active Clue
          </h3>
          <p className="text-xs mt-0.5 font-clue text-white/40">
            Select a tile from the Board Matrix above to open clue &amp; adjudication.
          </p>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border tracking-wide uppercase font-clue bg-blue-500/10 border-blue-500/30 text-blue-300">
          Board Ready
        </span>
      </div>
    );
  }

  // Active Clue Adjudication Mode
  return <ClueAdjudicationCard />;
};
