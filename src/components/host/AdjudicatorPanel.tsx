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
      <div className="flex flex-col gap-4 bg-slate-900/95 border-2 border-amber-500/40 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-sm">
            <Trophy className="w-4 h-4" /> FINAL JEOPARDY OPERATOR CONTROLS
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400">FINAL CLUE</span>
            <p className="text-sm font-semibold text-slate-100 mt-0.5">{fj.clueText}</p>
          </div>
          <div className="border-l border-slate-800 pl-3">
            <span className="text-[10px] font-mono uppercase text-emerald-400">SECRET ANSWER</span>
            <p className="text-base font-black text-emerald-300 mt-0.5">{fj.answerText}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {teams.map((t) => {
            const wager = t.finalWager ?? 0;
            return (
              <div key={t.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col gap-2">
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
                    className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-amber-300"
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
      <div className="flex items-center justify-between p-5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase font-mono">
            NO ACTIVE CLUE SELECTED
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any point tile in the Mini-Grid Mirror above (or on the Stage) to open a clue.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-400">
          READY FOR NEXT SELECTION
        </span>
      </div>
    );
  }

  const { clue, categoryTitle, phase, wager, deductedTeamIds, timerSeconds, timerRunning } = activeClue;
  const controlTeam = teams.find((t) => t.id === boardControlTeamId);
  const effectivePoints = wager !== null ? wager : clue.points;

  return (
    <div className="flex flex-col gap-3 bg-slate-900 border-2 border-cyan-500/40 rounded-xl p-4 shadow-xl">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/40 text-cyan-300 font-mono text-xs font-bold">
            {categoryTitle} // {effectivePoints} PTS
          </span>
          {clue.isDailyDouble && (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> DAILY DOUBLE
            </span>
          )}
        </div>

        {/* Timer & Modal Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => startTimer(5)}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200"
          >
            5s Timer
          </button>
          <button
            onClick={() => startTimer(10)}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200"
          >
            10s Timer
          </button>
          <button
            onClick={toggleTimer}
            className="px-2.5 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-400/50 text-xs font-mono text-cyan-200 flex items-center gap-1"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {timerSeconds}s (Space)
          </button>

          <button
            onClick={revealClueAnswer}
            disabled={phase === 'ANSWER_REVEALED'}
            className="px-3 py-1 rounded bg-emerald-600/30 hover:bg-emerald-600/50 disabled:opacity-40 border border-emerald-400/50 text-xs font-bold text-emerald-200 flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Answer on Stage
          </button>

          <button
            onClick={() => closeActiveClue(true)}
            className="px-3 py-1 rounded bg-amber-600/30 hover:bg-amber-600/50 border border-amber-400/50 text-xs font-bold text-amber-200 flex items-center gap-1"
          >
            <SkipForward className="w-3.5 h-3.5" /> Pass / Return to Board
          </button>

          <button
            onClick={() => closeActiveClue(false)}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1"
            title="Cancel without marking tile answered"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Cancel
          </button>
        </div>
      </div>

      {/* Daily Double Wager Prompt (if in DAILY_DOUBLE_WAGER phase) */}
      {phase === 'DAILY_DOUBLE_WAGER' && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-amber-950/40 border border-amber-400/50">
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
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
            CLUE ON PROJECTOR
          </span>
          <p className="text-base font-bold text-slate-100 leading-snug">{clue.clueText}</p>
          {clue.codeSnippet && (
            <pre className="mt-2 p-2 rounded bg-slate-900 border border-slate-700 font-mono text-xs text-emerald-300 overflow-x-auto">
              <code>{clue.codeSnippet}</code>
            </pre>
          )}
        </div>

        <div className="p-3 rounded-lg bg-emerald-950/30 border-2 border-emerald-500/40 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block mb-1">
              SECRET HOST ANSWER (PRIVATE UNTIL REVEALED)
            </span>
            <p className="text-xl md:text-2xl font-black text-emerald-300 tracking-wide">
              {clue.answerText}
            </p>
          </div>
          {clue.hostNotes && (
            <p className="text-xs text-slate-300 mt-2 italic border-t border-emerald-500/20 pt-1.5">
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
              className="flex flex-col justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800 gap-2"
              style={{ borderColor: team.id === boardControlTeamId ? team.color : undefined }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-xs truncate" style={{ color: team.color }}>
                  {team.name}
                </span>
                <span className="font-mono text-xs text-slate-400">{team.score}</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => adjudicateClue(team.id, true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
                >
                  <Check className="w-3.5 h-3.5" /> +{effectivePoints}
                </button>
                <button
                  onClick={() => adjudicateClue(team.id, false)}
                  disabled={alreadyDeducted}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs shadow transition"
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
