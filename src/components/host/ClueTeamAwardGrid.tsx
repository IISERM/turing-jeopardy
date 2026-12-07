import React, { useMemo, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Check, Lock, Search, X, Zap } from 'lucide-react';
import { getSortedTeamsWithRank } from '../../utils/teams';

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
  const [filterQuery, setFilterQuery] = useState('');

  const buzzedTeam = buzzedTeamId ? teams.find((t) => t.id === buzzedTeamId) : undefined;
  const buzzedAlreadyDeducted = buzzedTeam ? deductedTeamIds.includes(buzzedTeam.id) : false;

  const orderedTeams = useMemo(() => {
    const deductedSet = new Set(deductedTeamIds);
    const ranked = getSortedTeamsWithRank(teams).map((r) => r.team);
    ranked.sort((a, b) => {
      const aBuzz = a.id === buzzedTeamId ? 0 : 1;
      const bBuzz = b.id === buzzedTeamId ? 0 : 1;
      if (aBuzz !== bBuzz) return aBuzz - bBuzz;

      const aDeducted = deductedSet.has(a.id) ? 1 : 0;
      const bDeducted = deductedSet.has(b.id) ? 1 : 0;
      if (aDeducted !== bDeducted) return aDeducted - bDeducted;

      const aCtrl = a.id === boardControlTeamId ? 0 : 1;
      const bCtrl = b.id === boardControlTeamId ? 0 : 1;
      return aCtrl - bCtrl;
    });
    const q = filterQuery.trim().toLowerCase();
    return q ? ranked.filter((t) => t.name.toLowerCase().includes(q)) : ranked;
  }, [teams, deductedTeamIds, buzzedTeamId, boardControlTeamId, filterQuery]);

  return (
    <div className="flex flex-col gap-2 pt-0.5">
      {/* ── Pinned 1-Click Adjudicate Bar for Active Buzzed Team ── */}
      {buzzedTeam && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          style={{
            borderRadius: 'var(--radius-card-inner)',
            background: 'rgba(255,208,38,0.14)',
            boxShadow: 'inset 0 0 0 1.5px var(--color-gold)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-gold text-black shrink-0">
              <Zap className="w-3 h-3 fill-current" /> BUZZED
            </span>
            <span className="font-extrabold text-sm truncate" style={{ color: buzzedTeam.color }}>
              {buzzedTeam.name}
            </span>
            <span className="text-xs font-semibold tabular-nums text-white/60 shrink-0">
              ({buzzedTeam.score.toLocaleString()} pts)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => adjudicateClue(buzzedTeam.id, true)}
              aria-label={`Award ${effectivePoints} points to buzzed team ${buzzedTeam.name}`}
              className="flex items-center gap-1 py-1.5 px-3.5 rounded-full font-bold text-xs bg-emerald-500/20 hover:bg-emerald-500/35 text-award transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> +{effectivePoints}
            </button>
            <button
              type="button"
              onClick={() => adjudicateClue(buzzedTeam.id, false)}
              disabled={buzzedAlreadyDeducted}
              aria-label={`Deduct ${effectivePoints} points from buzzed team ${buzzedTeam.name}`}
              className="flex items-center gap-1 py-1.5 px-3.5 rounded-full font-bold text-xs bg-rose-500/20 hover:bg-rose-500/35 text-deduct disabled:opacity-30 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> −{effectivePoints}
            </button>
          </div>
        </div>
      )}

      {/* ── Filter Bar when > 8 teams ── */}
      {teams.length > 8 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Quick find team to adjudicate..."
            aria-label="Filter teams for adjudication"
            className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>
      )}

      <div
        className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 ${
          teams.length > 8 ? 'max-h-60 overflow-y-auto pr-1' : ''
        }`}
        style={{ scrollbarWidth: 'thin' }}
      >
        {orderedTeams.map((team) => {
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
    </div>
  );
};
