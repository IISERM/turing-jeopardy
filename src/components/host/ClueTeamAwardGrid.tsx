import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Check, Lock, X } from 'lucide-react';

interface ClueTeamAwardGridProps {
  effectivePoints: number;
  deductedTeamIds: string[];
  buzzedTeamId?: string | null;
}

export const ClueTeamAwardGrid: React.FC<ClueTeamAwardGridProps> = ({
  effectivePoints,
  deductedTeamIds,
  buzzedTeamId,
}) => {
  const { teams, boardControlTeamId, adjudicateClue } = useGameStore();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-0.5">
      {teams.map((team) => {
        const alreadyDeducted = deductedTeamIds.includes(team.id);
        const isBuzzed = team.id === buzzedTeamId;
        return (
          <div
            key={team.id}
            className="flex flex-col justify-between p-2.5 gap-2"
            style={{
              borderRadius: 'var(--radius-card-inner)',
              background: isBuzzed
                ? 'rgba(255,208,38,0.12)'
                : alreadyDeducted
                  ? 'rgba(244,63,94,0.1)'
                  : 'var(--host-surface-2)',
              boxShadow: isBuzzed
                ? 'inset 0 0 0 1.5px var(--color-gold)'
                : team.id === boardControlTeamId && !alreadyDeducted
                  ? `inset 0 0 0 1px ${team.color}55`
                  : 'none',
            }}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`font-bold text-xs truncate ${alreadyDeducted && !isBuzzed ? 'opacity-60' : ''}`}
                style={{ color: team.color }}
              >
                {team.name}
              </span>
              {isBuzzed ? (
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-gold text-black shrink-0">
                  BUZZED
                </span>
              ) : alreadyDeducted ? (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-deduct shrink-0">
                  <Lock className="w-2.5 h-2.5" /> LOCKED
                </span>
              ) : (
                <span className="text-xs font-bold tabular-nums text-white/55">
                  {team.score}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => adjudicateClue(team.id, true)}
                aria-label={`Award ${effectivePoints} points to ${team.name}`}
                className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full font-bold text-xs bg-emerald-500/15 hover:bg-emerald-500/25 text-award transition-colors duration-200 ease-in-out min-h-[32px]"
              >
                <Check className="w-3 h-3" /> +{effectivePoints}
              </button>
              <button
                type="button"
                onClick={() => adjudicateClue(team.id, false)}
                disabled={alreadyDeducted}
                aria-label={`Deduct ${effectivePoints} points from ${team.name}`}
                className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full font-bold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-deduct disabled:opacity-30 transition-colors duration-200 ease-in-out min-h-[32px]"
              >
                <X className="w-3 h-3" /> −{effectivePoints}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
