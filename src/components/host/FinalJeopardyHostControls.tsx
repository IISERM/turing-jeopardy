import React, { useMemo, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Search, Trophy } from 'lucide-react';
import { getSortedTeamsWithRank } from '../../utils/teams';

export const FinalJeopardyHostControls: React.FC = () => {
  const {
    pack,
    teams,
    finalPhase,
    setFinalPhase,
    updateTeam,
    adjustScore,
  } = useGameStore();

  const [filterQuery, setFilterQuery] = useState('');
  const fj = pack.finalJeopardy;

  const visibleTeams = useMemo(() => {
    const ranked = getSortedTeamsWithRank(teams);
    const q = filterQuery.trim().toLowerCase();
    return q ? ranked.filter(({ team }) => team.name.toLowerCase().includes(q)) : ranked;
  }, [teams, filterQuery]);

  return (
    <div
      className="flex flex-col gap-3"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* ── Top Bar: Title & Phase Selectors ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div
          className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider"
          style={{ color: 'var(--color-daily-double)' }}
        >
          <Trophy className="w-3.5 h-3.5" /> Final Jeopardy Controls
        </div>

        <div
          role="tablist"
          aria-label="Final Jeopardy Phases"
          className="flex items-center rounded-full p-1 gap-0.5"
          style={{ background: 'var(--host-surface-2)' }}
        >
          {(['CATEGORY', 'WAGER', 'CLUE_THINK', 'REVEAL'] as const).map((ph) => {
            const active = finalPhase === ph;
            return (
              <button
                key={ph}
                role="tab"
                aria-selected={active}
                onClick={() => setFinalPhase(ph)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors duration-200 min-h-[26px] ${
                  active ? 'bg-turing-hotpink text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {ph}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Final Clue & Secret Answer Split ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          className="p-3"
          style={{
            background: 'var(--host-surface-2)',
            borderRadius: 'var(--radius-card-inner)',
          }}
        >
          <span
            className="text-[10px] uppercase font-bold tracking-wider block mb-0.5"
            style={{ color: 'rgba(255, 255, 255, 0.4)' }}
          >
            Final Clue
          </span>
          <p
            className="text-xs font-semibold leading-relaxed"
            style={{ color: 'rgba(255, 255, 255, 0.9)' }}
          >
            {fj.clueText}
          </p>
        </div>

        <div
          className="p-3 bg-emerald-500/10"
          style={{ borderRadius: 'var(--radius-card-inner)' }}
        >
          <span
            className="text-[10px] uppercase font-bold tracking-wider block mb-0.5"
            style={{ color: 'var(--color-award)' }}
          >
            Secret Answer
          </span>
          <p
            className="text-sm font-black leading-relaxed"
            style={{ color: 'var(--color-award)' }}
          >
            {fj.answerText}
          </p>
        </div>
      </div>

      {/* ── Teams Final Wager & Adjudication Cards ── */}
      {teams.length > 8 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter teams for Final Jeopardy wagers..."
            aria-label="Filter Final Jeopardy teams"
            className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>
      )}

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 ${
          teams.length > 8 ? 'max-h-64 overflow-y-auto pr-1' : ''
        }`}
        style={{ scrollbarWidth: 'thin' }}
      >
        {visibleTeams.map(({ team: t, rank }) => {
          const wager = t.finalWager ?? 0;
          return (
            <div
              key={t.id}
              className="p-2.5 flex flex-col gap-2 transition-colors duration-200"
              style={{
                background: 'var(--host-surface-2)',
                borderRadius: 'var(--radius-card-inner)',
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="font-bold text-xs truncate"
                  style={{ color: t.color }}
                >
                  #{rank} {t.name}
                </span>
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: 'rgba(255, 255, 255, 0.5)' }}
                >
                  {t.score.toLocaleString()} pts
                </span>
              </div>

              {/* Uniform-sized Wager Input and Square Award/Deduct Buttons */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <input
                  type="number"
                  min={0}
                  value={wager}
                  aria-label={`Final wager for ${t.name}`}
                  onChange={(e) =>
                    updateTeam(t.id, { finalWager: Math.max(0, Number(e.target.value)) })
                  }
                  placeholder="Wager"
                  className="flex-1 min-w-0 px-3.5 py-1.5 rounded-full text-xs tabular-nums font-bold text-gold focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  style={{ background: 'var(--host-surface-3)' }}
                />
                <button
                  type="button"
                  onClick={() => adjustScore(t.id, wager)}
                  aria-label={`Award final wager of ${wager} to ${t.name}`}
                  className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-sm font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-award transition-colors duration-200 ease-in-out"
                  title="Award Final Wager (+)"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => adjustScore(t.id, -wager)}
                  aria-label={`Deduct final wager of ${wager} from ${t.name}`}
                  className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-sm font-bold bg-rose-500/15 hover:bg-rose-500/25 text-deduct transition-colors duration-200 ease-in-out"
                  title="Deduct Final Wager (-)"
                >
                  −
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
