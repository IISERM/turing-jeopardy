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
            className="flex flex-col justify-between p-2 rounded-lg gap-1.5"
            style={{
              background: isBuzzed
                ? 'rgba(255,208,38,0.1)'
                : alreadyDeducted
                  ? 'rgba(244,63,94,0.06)'
                  : 'var(--color-host-canvas)',
              border: `1px solid ${
                isBuzzed
                  ? 'var(--color-gold)'
                  : alreadyDeducted
                    ? 'rgba(244,63,94,0.35)'
                    : team.id === boardControlTeamId
                      ? team.color
                      : 'var(--color-host-hairline)'
              }`,
            }}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`font-bold text-xs truncate ${alreadyDeducted && !isBuzzed ? 'opacity-60' : ''}`}
                style={{ color: team.color, fontFamily: 'var(--font-display)' }}
              >
                {team.name}
              </span>
              {isBuzzed ? (
                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-gold text-black shrink-0">
                  BUZZED
                </span>
              ) : alreadyDeducted ? (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-deduct shrink-0">
                  <Lock className="w-2.5 h-2.5" /> LOCKED
                </span>
              ) : (
                <span
                  className="text-xs tabular-nums text-white/50"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {team.score}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => adjudicateClue(team.id, true)}
                aria-label={`Award ${effectivePoints} points to ${team.name}`}
                className="flex items-center justify-center gap-1 py-1.5 px-2 rounded font-bold text-xs bg-emerald-500/15 hover:bg-emerald-500/25 text-award border border-emerald-500/30 transition-colors duration-200 ease-in-out min-h-[32px]"
              >
                <Check className="w-3 h-3" /> +{effectivePoints}
              </button>
              <button
                type="button"
                onClick={() => adjudicateClue(team.id, false)}
                disabled={alreadyDeducted}
                aria-label={`Deduct ${effectivePoints} points from ${team.name}`}
                className="flex items-center justify-center gap-1 py-1.5 px-2 rounded font-bold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-deduct border border-rose-500/30 disabled:opacity-30 transition-colors duration-200 ease-in-out min-h-[32px]"
              >
                <X className="w-3 h-3" /> -{effectivePoints}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
