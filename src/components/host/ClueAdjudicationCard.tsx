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
      className="flex flex-col gap-3"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* ── Top Bar: Clue Badge & Timer / Action Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: 'var(--color-tile-active)',
              color: 'var(--color-gold)',
            }}
          >
            {categoryTitle} — {effectivePoints} PTS
          </span>
          {clue.isDailyDouble && (
            <span
              className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"
              style={{
                background: 'rgba(245,158,11,0.16)',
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
            disabled={phase !== 'CLUE_OPEN'}
            aria-label="Start 5 second timer"
            className="px-3 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-35 disabled:pointer-events-none bg-neutral-btn hover:bg-neutral-btn-hover text-white/80"
          >
            5s
          </button>
          <button
            onClick={() => startTimer(10)}
            disabled={phase !== 'CLUE_OPEN'}
            aria-label="Start 10 second timer"
            className="px-3 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-35 disabled:pointer-events-none bg-neutral-btn hover:bg-neutral-btn-hover text-white/80"
          >
            10s
          </button>
          <button
            onClick={toggleTimer}
            disabled={phase !== 'CLUE_OPEN'}
            aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            aria-live="polite"
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-colors disabled:opacity-35 disabled:pointer-events-none ${
              timerRunning
                ? 'bg-amber-500/20 text-daily-double'
                : 'bg-neutral-btn text-white'
            }`}
          >
            {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {timerSeconds}s
          </button>
          <button
            onClick={revealClueAnswer}
            disabled={phase === 'ANSWER_REVEALED'}
            aria-label="Reveal Answer on Stage"
            className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 bg-emerald-500/15 hover:bg-emerald-500/25 text-award"
          >
            <Eye className="w-3 h-3" /> Reveal Answer
          </button>
          <button
            onClick={() => closeActiveClue(true)}
            aria-label="Pass clue and close"
            title="Mark clue passed (no points)"
            className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors bg-amber-500/15 hover:bg-amber-500/25 text-daily-double"
          >
            <SkipForward className="w-3 h-3" /> Pass
          </button>
          <button
            onClick={() => closeActiveClue(false)}
            aria-label="Cancel clue without closing tile"
            className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors hover:bg-white/10 bg-neutral-btn text-white/60"
            title="Cancel without marking tile answered"
          >
            <ArrowLeft className="w-3 h-3" /> Cancel
          </button>
        </div>
      </div>

      {/* ── Daily Double Wager Lock Prompt ── */}
      {phase === 'DAILY_DOUBLE_WAGER' && (
        <div
          className="flex flex-wrap items-center justify-between gap-2.5 p-3"
          style={{
            background: 'rgba(245,158,11,0.1)',
            borderRadius: 'var(--radius-card-inner)',
          }}
        >
          <div className="text-xs text-amber-200/90 font-medium">
            <strong className="uppercase">Daily Double</strong> — Wager for{' '}
            <span className="font-bold underline">{controlTeam?.name || 'Active Team'}</span>:
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={100}
              min={100}
              value={wagerInput}
              onChange={(e) => setWagerInput(e.target.value)}
              className="w-28 px-4 py-1.5 rounded-full text-xs tabular-nums font-bold focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              style={{
                background: 'var(--host-surface-2)',
                color: 'var(--color-gold)',
              }}
            />
            <button
              onClick={() => setDailyDoubleWager(Math.max(0, Number(wagerInput) || clue.points))}
              className="px-4 py-1.5 rounded-full text-xs font-bold transition-colors duration-200 ease-in-out bg-turing-hotpink hover:bg-turing-hotpink-hover text-white"
            >
              Set Wager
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
