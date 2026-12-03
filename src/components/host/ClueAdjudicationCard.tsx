import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Eye, ArrowLeft, Sparkles, Play, Pause, SkipForward } from 'lucide-react';
import { ClueTeamAwardGrid } from './ClueTeamAwardGrid';
import { ClueAnswerDisplay } from './ClueAnswerDisplay';

interface ClueAdjudicationCardProps {
  buzzedTeamId?: string | null;
}

export const ClueAdjudicationCard: React.FC<ClueAdjudicationCardProps> = ({ buzzedTeamId }) => {
  const {
    activeClue,
    teams,
    boardControlTeamId,
    setDailyDoubleWager,
    revealClueAnswer,
    closeActiveClue,
    startTimer,
    toggleTimer,
  } = useGameStore();

  const [wagerInput, setWagerInput] = useState<string>('400');

  useEffect(() => {
    if (activeClue) {
      setWagerInput(String(activeClue.wager ?? activeClue.clue.points));
    }
  }, [activeClue?.clue.id, activeClue?.wager]);

  if (!activeClue) return null;

  const { clue, categoryTitle, phase, wager, deductedTeamIds, timerSeconds, timerRunning } = activeClue;
  const controlTeam = teams.find((t) => t.id === boardControlTeamId);
  const effectivePoints = wager !== null ? wager : clue.points;

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-3"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* ── Top Bar: Clue Badge & Timer / Action Controls ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-bold"
            style={{
              background: 'var(--color-tile-active)',
              border: '1px solid var(--color-tile-border)',
              color: 'var(--color-gold)',
              fontFamily: 'var(--font-clue)',
            }}
          >
            {categoryTitle} — {effectivePoints} PTS
          </span>
          {clue.isDailyDouble && (
            <span
              className="px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"
              style={{
                background: 'rgba(245,158,11,0.12)',
                border: '1px solid rgba(245,158,11,0.3)',
                color: 'var(--color-daily-double)',
              }}
            >
              <Sparkles className="w-3 h-3" /> DAILY DOUBLE
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => startTimer(5)}
            aria-label="Start 5 second timer"
            className="px-2.5 py-1 rounded text-xs transition-colors bg-neutral-btn hover:bg-neutral-btn-hover border border-host-hairline text-white/80"
          >
            5s
          </button>
          <button
            onClick={() => startTimer(10)}
            aria-label="Start 10 second timer"
            className="px-2.5 py-1 rounded text-xs transition-colors bg-neutral-btn hover:bg-neutral-btn-hover border border-host-hairline text-white/80"
          >
            10s
          </button>
          <button
            onClick={toggleTimer}
            aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            aria-live="polite"
            className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 transition-colors border ${
              timerRunning
                ? 'bg-amber-500/15 border-daily-double text-daily-double'
                : 'bg-neutral-btn border-host-hairline text-white'
            }`}
          >
            {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {timerSeconds}s
          </button>
          <button
            onClick={revealClueAnswer}
            disabled={phase === 'ANSWER_REVEALED'}
            aria-label="Reveal Answer on Stage"
            className="px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-award"
          >
            <Eye className="w-3 h-3" /> Reveal Answer
          </button>
          <button
            onClick={() => closeActiveClue(true)}
            aria-label="Pass clue and close"
            className="px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-daily-double"
          >
            <SkipForward className="w-3 h-3" /> Pass
          </button>
          <button
            onClick={() => closeActiveClue(false)}
            aria-label="Cancel clue without closing tile"
            className="px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors hover:bg-white/10 bg-neutral-btn border border-host-hairline text-white/50"
            title="Cancel without marking tile answered"
          >
            <ArrowLeft className="w-3 h-3" /> Cancel
          </button>
        </div>
      </div>

      {/* ── Daily Double Wager Lock Prompt ── */}
      {phase === 'DAILY_DOUBLE_WAGER' && (
        <div
          className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 rounded-lg"
          style={{
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.3)',
          }}
        >
          <div className="text-xs text-amber-200/90 font-medium">
            <strong className="uppercase">Daily Double Wager:</strong> Enter wager for{' '}
            <span className="font-bold underline">{controlTeam?.name || 'Active Team'}</span>:
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={100}
              min={100}
              value={wagerInput}
              onChange={(e) => setWagerInput(e.target.value)}
              className="w-24 px-2.5 py-1 rounded text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-amber-500/50"
              style={{
                background: 'var(--color-host-canvas)',
                border: '1px solid var(--color-host-hairline)',
                color: 'var(--color-gold)',
              }}
            />
            <button
              onClick={() => setDailyDoubleWager(Math.max(0, Number(wagerInput) || clue.points))}
              className="px-3 py-1 rounded text-xs font-bold transition-colors duration-200 ease-in-out bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40"
            >
              Lock Wager
            </button>
          </div>
        </div>
      )}

      {/* ── Clue Reading & Secret Answer Split ── */}
      <ClueAnswerDisplay clue={clue} />

      {/* ── 1-Click Team Award / Deduct Buttons ── */}
      <ClueTeamAwardGrid
        effectivePoints={effectivePoints}
        deductedTeamIds={deductedTeamIds}
        buzzedTeamId={buzzedTeamId}
      />
    </div>
  );
};
