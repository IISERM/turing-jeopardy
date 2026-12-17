import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Search, Trophy } from 'lucide-react';
import { getSortedTeamsWithRank } from '../../utils/teams';
import { FinalJeopardyTeamCard } from './FinalJeopardyTeamCard';
import { FinalJeopardyTimerBar } from './FinalJeopardyTimerBar';

const FINAL_PHASE_TABS = [
  { id: 'TITLE', label: '1. Title' },
  { id: 'CATEGORY', label: '2. Category' },
  { id: 'WAGER', label: '3. Wagers' },
  { id: 'CLUE_THINK', label: '4. Clue' },
  { id: 'REVEAL', label: '5. Answer' },
] as const;

export const FinalJeopardyHostControls: React.FC = () => {
  const {
    pack,
    teams,
    finalPhase,
    finalTimerSeconds,
    finalTimerMax,
    finalTimerRunning,
    setFinalPhase,
    toggleTimer,
    resetFinalTimer,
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
          <Trophy className="w-3.5 h-3.5" /> Final Jeopardy
        </div>

        <div
          role="tablist"
          aria-label="Final Jeopardy Phases"
          className="flex flex-wrap items-center rounded-full p-1 gap-0.5"
          style={{ background: 'var(--host-surface-2)' }}
        >
          {FINAL_PHASE_TABS.map(({ id: ph, label }) => {
            const active = (finalPhase ?? 'TITLE') === ph;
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
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Category Preview & Host-Controlled 30s Timer ── */}
      <FinalJeopardyTimerBar
        categoryTitle={fj.categoryTitle}
        isCluePhase={finalPhase === 'CLUE_THINK'}
        timerSeconds={finalTimerSeconds ?? 30}
        timerMax={finalTimerMax ?? 30}
        timerRunning={!!finalTimerRunning}
        onToggleTimer={toggleTimer}
        onResetTimer={() => resetFinalTimer(30)}
      />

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
            Answer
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
            placeholder="Find a team..."
            aria-label="Filter Final Jeopardy teams"
            className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>
      )}

      <motion.div
        layoutScroll
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 ${
          teams.length > 8 ? 'max-h-64 overflow-y-auto pr-1' : ''
        }`}
        style={{ scrollbarWidth: 'thin' }}
      >
        {visibleTeams.map(({ team, rank }) => (
          <FinalJeopardyTeamCard
            key={team.id}
            team={team}
            rank={rank}
            onUpdateWager={(wager) => updateTeam(team.id, { finalWager: wager })}
            onAdjustScore={(delta) => adjustScore(team.id, delta)}
          />
        ))}
      </motion.div>
    </div>
  );
};
