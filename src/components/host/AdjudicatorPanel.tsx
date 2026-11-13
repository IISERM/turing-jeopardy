import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import {
  Check,
  X,
  Eye,
  ArrowLeft,
  Sparkles,
  Play,
  Pause,
  SkipForward,
  Trophy,
} from 'lucide-react';

export const AdjudicatorPanel: React.FC = () => {
  const {
    pack,
    currentRound,
    activeClue,
    teams,
    boardControlTeamId,
    finalPhase,
    setDailyDoubleWager,
    revealClueAnswer,
    closeActiveClue,
    adjudicateClue,
    startTimer,
    toggleTimer,
    setFinalPhase,
    updateTeam,
    adjustScore,
  } = useGameStore();

  const [wagerInput, setWagerInput] = useState<string>('400');

  useEffect(() => {
    if (activeClue) {
      setWagerInput(String(activeClue.clue.points));
    }
  }, [activeClue?.clue.id]);

  // Final Jeopardy Host Control Mode
  if (currentRound === 'final') {
    const fj = pack.finalJeopardy;
    return (
      <div
        className="flex flex-col gap-4 rounded-lg p-4"
        style={{
          background: 'var(--color-host-panel)',
          border: '2px solid var(--color-daily-double)',
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3"
          style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
        >
          <div className="flex items-center gap-2 font-mono font-bold text-sm" style={{ color: 'var(--color-daily-double)' }}>
            <Trophy className="w-4 h-4" /> FINAL JEOPARDY CONTROLS
          </div>
          <div className="flex items-center gap-1.5">
            {(['CATEGORY', 'WAGER', 'CLUE_THINK', 'REVEAL'] as const).map((ph) => (
              <button
                key={ph}
                onClick={() => setFinalPhase(ph)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold border transition ${
                  finalPhase === ph
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {ph}
              </button>
            ))}
          </div>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded-lg"
          style={{ background: 'var(--color-host-canvas)', border: '1px solid var(--color-host-hairline)' }}
        >
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400">FINAL CLUE</span>
            <p className="text-sm font-semibold text-slate-100 mt-0.5">{fj.clueText}</p>
          </div>
          <div
            className="border-l pl-3"
            style={{ borderColor: 'var(--color-host-hairline)' }}
          >
            <span className="text-[10px] font-mono uppercase text-emerald-400">SECRET ANSWER</span>
            <p className="text-base font-black text-emerald-300 mt-0.5">{fj.answerText}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {teams.map((t) => {
            const wager = t.finalWager ?? 0;
            return (
              <div
                key={t.id}
                className="p-2.5 rounded-lg flex flex-col gap-2"
                style={{ background: 'var(--color-host-canvas)', border: '1px solid var(--color-host-hairline)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs truncate" style={{ color: t.color }}>
                    {t.name}
                  </span>
                  <span className="font-mono text-xs text-slate-300">{t.score} pts</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={wager}
                    onChange={(e) => updateTeam(t.id, { finalWager: Math.max(0, Number(e.target.value)) })}
                    placeholder="Wager"
                    className="w-full px-2 py-1 rounded text-xs font-mono focus:outline-none"
                  style={{
                    background: 'var(--color-host-panel)',
                    border: '1px solid var(--color-host-hairline)',
                    color: 'var(--color-gold)',
                  }}
                  />
                  <button
                    onClick={() => adjustScore(t.id, wager)}
                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    title="Award Final Wager"
                  >
                    +W
                  </button>
                  <button
                    onClick={() => adjustScore(t.id, -wager)}
                    className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                    title="Deduct Final Wager"
                  >
                    -W
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Idle State (No clue open)
  if (!activeClue) {
    return (
      <div
        className="flex items-center justify-between p-5 rounded-lg"
        style={{
          background: 'var(--color-host-panel)',
          border: '1px solid var(--color-host-hairline)',
          color: '#94A3B8',
        }}
      >
        <div>
          <h3
            className="text-sm font-bold uppercase"
            style={{ color: '#E2E8F0', fontFamily: 'var(--font-mono)' }}
          >
            NO ACTIVE CLUE
          </h3>
          <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
            Click any tile in the Board Mirror or on the Stage.
          </p>
        </div>
        <span
          className="text-xs font-mono px-3 py-1 rounded"
          style={{
            background: 'var(--color-host-canvas)',
            border: '1px solid var(--color-host-hairline)',
            color: '#60A5FA',
          }}
        >
          READY
        </span>
      </div>
    );
  }

  const { clue, categoryTitle, phase, wager, deductedTeamIds, timerSeconds, timerRunning } = activeClue;
  const controlTeam = teams.find((t) => t.id === boardControlTeamId);
  const effectivePoints = wager !== null ? wager : clue.points;

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-4"
      style={{
        background: 'var(--color-host-panel)',
        border: '2px solid var(--color-tile-border)',
      }}
    >
      {/* Header Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2.5"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded font-mono text-xs font-bold"
            style={{
              background: 'var(--color-tile-active)',
              border: '1px solid var(--color-tile-border)',
              color: 'var(--color-gold)',
            }}
          >
            {categoryTitle} — {effectivePoints} PTS
          </span>
          {clue.isDailyDouble && (
            <span
              className="px-2 py-0.5 rounded font-mono text-xs font-bold flex items-center gap-1"
              style={{
                background: 'rgba(245,158,11,0.15)',
                border: '1px solid var(--color-daily-double)',
                color: 'var(--color-daily-double)',
              }}
            >
              <Sparkles className="w-3 h-3" /> DAILY DOUBLE
            </span>
          )}
        </div>

        {/* Timer & Modal Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => startTimer(5)}
            className="px-2.5 py-1 rounded text-xs font-mono transition-colors"
            style={{
              background: 'var(--color-neutral-btn)',
              border: '1px solid var(--color-host-hairline)',
              color: '#E2E8F0',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn)')}
          >
            5s Timer
          </button>
          <button
            onClick={() => startTimer(10)}
            className="px-2.5 py-1 rounded text-xs font-mono transition-colors"
            style={{
              background: 'var(--color-neutral-btn)',
              border: '1px solid var(--color-host-hairline)',
              color: '#E2E8F0',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn)')}
          >
            10s Timer
          </button>
          <button
            onClick={toggleTimer}
            className="px-2.5 py-1 rounded text-xs font-mono font-bold flex items-center gap-1 transition-colors"
            style={{
              background: timerRunning ? 'rgba(245,158,11,0.2)' : 'var(--color-tile-active)',
              border: `1px solid ${timerRunning ? 'var(--color-daily-double)' : 'var(--color-tile-border)'}`,
              color: timerRunning ? 'var(--color-daily-double)' : '#E2E8F0',
            }}
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {timerSeconds}s (Space)
          </button>

          <button
            onClick={revealClueAnswer}
            disabled={phase === 'ANSWER_REVEALED'}
            className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1 transition-colors disabled:opacity-30"
            style={{
              background: 'rgba(16,185,129,0.15)',
              border: '1px solid var(--color-award)',
              color: 'var(--color-award)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(16,185,129,0.3)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(16,185,129,0.15)')}
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Answer on Stage
          </button>

          <button
            onClick={() => closeActiveClue(true)}
            className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1 transition-colors"
            style={{
              background: 'rgba(245,158,11,0.15)',
              border: '1px solid var(--color-daily-double)',
              color: 'var(--color-daily-double)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(245,158,11,0.3)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(245,158,11,0.15)')}
          >
            <SkipForward className="w-3.5 h-3.5" /> Pass / Return to Board
          </button>

          <button
            onClick={() => closeActiveClue(false)}
            className="px-2.5 py-1 rounded text-xs flex items-center gap-1 transition-colors"
            style={{
              background: 'var(--color-neutral-btn)',
              border: '1px solid var(--color-host-hairline)',
              color: '#94A3B8',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn)')}
            title="Cancel without marking tile answered"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Cancel
          </button>
        </div>
      </div>

      {/* Daily Double Wager Prompt (if in DAILY_DOUBLE_WAGER phase) */}
      {phase === 'DAILY_DOUBLE_WAGER' && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg"
          style={{
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid var(--color-daily-double)',
          }}
        >
          <div className="text-xs text-amber-200">
            <strong className="uppercase font-mono">DAILY DOUBLE WAGER LOCK:</strong> Stage is showing
            the DD Banner for{' '}
            <span className="font-bold underline">{controlTeam?.name || 'Active Team'}</span>. Enter
            their wager to reveal the clue text:
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={100}
              min={100}
              value={wagerInput}
              onChange={(e) => setWagerInput(e.target.value)}
              className="w-28 px-3 py-1.5 rounded bg-slate-950 border border-amber-400 font-mono font-bold text-amber-300 text-sm"
            />
            <button
              onClick={() => setDailyDoubleWager(Math.max(0, Number(wagerInput) || clue.points))}
              className="px-4 py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider"
            >
              Lock Wager & Reveal Clue
            </button>
          </div>
        </div>
      )}

      {/* Clue Text & Secret Host Answer Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div
          className="p-3 rounded-lg"
          style={{ background: 'var(--color-host-canvas)', border: '1px solid var(--color-host-hairline)' }}
        >
          <span className="text-[10px] font-mono uppercase tracking-widest block mb-1" style={{ color: '#475569' }}>
            CLUE ON PROJECTOR
          </span>
          <p className="text-base font-bold leading-snug" style={{ color: '#E2E8F0' }}>{clue.clueText}</p>
          {clue.codeSnippet && (
            <pre
              className="mt-2 p-2 rounded font-mono text-xs overflow-x-auto"
              style={{
                background: 'var(--color-studio-black)',
                border: '1px solid var(--color-host-hairline)',
                color: 'var(--color-award)',
              }}
            >
              <code>{clue.codeSnippet}</code>
            </pre>
          )}
        </div>

        <div
          className="p-3 rounded-lg flex flex-col justify-between"
          style={{
            background: 'rgba(16,185,129,0.06)',
            border: '2px solid var(--color-award)',
          }}
        >
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest block mb-1" style={{ color: 'var(--color-award)' }}>
              SECRET HOST ANSWER (PRIVATE)
            </span>
            <p className="text-xl md:text-2xl font-black tracking-wide" style={{ color: 'var(--color-award)' }}>
              {clue.answerText}
            </p>
          </div>
          {clue.hostNotes && (
            <p
              className="text-xs mt-2 italic pt-1.5"
              style={{ color: '#94A3B8', borderTop: '1px solid rgba(16,185,129,0.2)' }}
            >
              Note: {clue.hostNotes}
            </p>
          )}
        </div>
      </div>

      {/* 1-Click Team Award / Deduct Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-1">
        {teams.map((team) => {
          const alreadyDeducted = deductedTeamIds.includes(team.id);
          return (
            <div
              key={team.id}
              className="flex flex-col justify-between p-2.5 rounded-lg gap-2"
              style={{
                background: 'var(--color-host-canvas)',
                border: `1px solid ${team.id === boardControlTeamId ? team.color : 'var(--color-host-hairline)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-xs truncate" style={{ color: team.color }}>
                  {team.name}
                </span>
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}
                >
                  {team.score}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => adjudicateClue(team.id, true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded font-bold text-xs transition"
                  style={{ background: 'var(--color-award)', color: '#fff' }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                >
                  <Check className="w-3.5 h-3.5" /> +{effectivePoints}
                </button>
                <button
                  onClick={() => adjudicateClue(team.id, false)}
                  disabled={alreadyDeducted}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded font-bold text-xs disabled:opacity-40 transition"
                  style={{ background: 'var(--color-deduct)', color: '#fff' }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                >
                  <X className="w-3.5 h-3.5" /> -{effectivePoints}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
