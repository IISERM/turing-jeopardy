import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Search, Trophy } from 'lucide-react';
import { getSortedTeamsWithRank } from '../../utils/teams';
import { sortFinalJeopardyTeams } from '../../utils/finalJeopardy';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';
import { FinalJeopardyTeamCard } from './FinalJeopardyTeamCard';
import { FinalJeopardyTimerBar } from './FinalJeopardyTimerBar';
import { FinalJeopardySubmissionsBar } from './FinalJeopardySubmissionsBar';
import { FinalJeopardyClueSummary } from './FinalJeopardyClueSummary';

const FINAL_PHASE_TABS = [
  { id: 'TITLE', label: '1. Title' },
  { id: 'CATEGORY', label: '2. Category' },
  { id: 'WAGER', label: '3. Wagers' },
  { id: 'CLUE_THINK', label: '4. Clue' },
  { id: 'REVEAL', label: '5. Answer' },
] as const;

interface FinalJeopardyHostControlsProps {
  buzzer: UseBuzzerResult;
}

export const FinalJeopardyHostControls: React.FC<FinalJeopardyHostControlsProps> = ({
  buzzer,
}) => {
  const {
    pack,
    teams,
    finalPhase,
    finalTimerSeconds = 40,
    finalTimerMax = 40,
    finalTimerRunning = false,
    setFinalPhase,
    toggleTimer,
    resetFinalTimer,
    updateTeam,
    adjustScore,
  } = useGameStore();

  const [filterQuery, setFilterQuery] = useState('');
  const fj = pack.finalJeopardy;

  const sortedTeams = useMemo(
    () => sortFinalJeopardyTeams(getSortedTeamsWithRank(teams), fj.probableAnswers),
    [teams, fj.probableAnswers]
  );

  const visibleTeams = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return q ? sortedTeams.filter(({ team }) => team.name.toLowerCase().includes(q)) : sortedTeams;
  }, [sortedTeams, filterQuery]);

  const isWagerPhase = finalPhase === 'WAGER';
  const submittedCount = sortedTeams.filter(({ team }) => !!team.finalAnswer?.trim()).length;
  const matchedCount = sortedTeams.filter(({ match }) => match.isLikelyCorrect).length;
  const wageredTeamIds = useMemo(() => {
    const ids = new Set<string>();
    for (const entry of buzzer.finalWagers) {
      const id = buzzer.resolveBoardTeamId(entry.teamName, teams);
      if (id) ids.add(id);
    }
    return ids;
  }, [buzzer.finalWagers, buzzer.resolveBoardTeamId, teams]);
  const unmatchedNames = useMemo(() => {
    const source = isWagerPhase ? buzzer.finalWagers : buzzer.finalAnswers;
    return source
      .filter((entry) => !buzzer.resolveBoardTeamId(entry.teamName, teams))
      .map((entry) => entry.teamName);
  }, [isWagerPhase, buzzer.finalWagers, buzzer.finalAnswers, buzzer.resolveBoardTeamId, teams]);

  const handleClearWagers = () => {
    buzzer.clearFinalWagers();
    for (const team of teams) {
      if (team.finalWager) {
        updateTeam(team.id, { finalWager: 0 });
      }
    }
  };

  const handleClearAnswers = () => {
    buzzer.clearFinalAnswers();
    for (const team of teams) {
      if (team.finalAnswer) {
        updateTeam(team.id, { finalAnswer: '' });
      }
    }
  };

  return (
    <div
      className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
        scrollbarWidth: 'thin',
      }}
    >
      {/* ── Top Bar: Title & Phase Selectors ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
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

      {/* ── Category Preview & Host-Controlled 40s Timer ── */}
      <FinalJeopardyTimerBar
        categoryTitle={fj.categoryTitle}
        isCluePhase={finalPhase === 'CLUE_THINK'}
        timerSeconds={finalTimerSeconds ?? 40}
        timerMax={finalTimerMax ?? 40}
        timerRunning={!!finalTimerRunning}
        onToggleTimer={toggleTimer}
        onResetTimer={() => resetFinalTimer(40)}
      />

      {/* ── Live Submission Status Bar ── */}
      <FinalJeopardySubmissionsBar
        buzzer={buzzer}
        isWagerPhase={isWagerPhase}
        wageredCount={wageredTeamIds.size}
        submittedCount={submittedCount}
        totalTeams={teams.length}
        matchedCount={matchedCount}
        unmatchedNames={unmatchedNames}
        onClearWagers={handleClearWagers}
        onClearAnswers={handleClearAnswers}
      />

      {/* ── Final Clue & Secret Answer Split ── */}
      <FinalJeopardyClueSummary clue={fj} expand={teams.length <= 8} />

      {/* ── Teams Final Wager & Adjudication Cards ── */}
      {teams.length > 8 && (
        <div className="relative shrink-0">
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
          teams.length > 8 ? 'flex-1 min-h-0 overflow-y-auto pr-1' : 'shrink-0'
        }`}
        style={{ scrollbarWidth: 'thin' }}
      >
        {visibleTeams.map(({ team, rank, match }) => (
          <FinalJeopardyTeamCard
            key={team.id}
            team={team}
            rank={rank}
            match={match}
            wagerSubmitted={wageredTeamIds.has(team.id)}
            onUpdateWager={(wager) => updateTeam(team.id, { finalWager: wager })}
            onAdjustScore={(delta) => adjustScore(team.id, delta)}
          />
        ))}
      </motion.div>
    </div>
  );
};
