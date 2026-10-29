import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Sparkles, Volume2, Timer, CheckCircle2 } from 'lucide-react';

export const ClueModal: React.FC = () => {
  const { activeClue, teams, boardControlTeamId } = useGameStore();

  if (!activeClue) return null;

  const {
    categoryTitle,
    clue,
    phase,
    wager,
    answeringTeamId,
    timerSeconds,
    timerMax,
    timerRunning,
  } = activeClue;

  const controlTeam = teams.find((t) => t.id === boardControlTeamId);
  const winningTeam = teams.find((t) => t.id === answeringTeamId);
  const displayPoints = wager !== null ? wager : clue.points;
  const timerPct = timerMax > 0 ? (timerSeconds / timerMax) * 100 : 0;

  const timerIconClass = timerRunning
    ? 'w-6 h-6 text-cyan-400 animate-pulse'
    : 'w-6 h-6 text-slate-500';

  const timerTextClass =
    timerSeconds <= 3 && timerRunning ? 'text-rose-400' : '';

  const timerBarClass =
    timerSeconds <= 3
      ? 'h-full transition-all duration-300 bg-rose-500 shadow-[0_0_15px_#f43f5e]'
      : 'h-full transition-all duration-300 bg-cyan-400 shadow-[0_0_15px_#22d3ee]';

  return (
    <AnimatePresence>
      <motion.div
        key={clue.id}
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.3, type: 'spring', bounce: 0.2 }}
        className="fixed inset-0 z-40 flex flex-col justify-between bg-slate-950/95 backdrop-blur-xl p-6 md:p-12 pb-32 select-none"
      >
        {/* Top Countdown Progress Bar */}
        <div className="w-full max-w-6xl mx-auto">
          <div className="flex items-center justify-between border-b border-indigo-500/30 pb-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-md bg-indigo-950 border border-indigo-500/40 text-cyan-300 font-bold uppercase tracking-widest text-sm md:text-base">
                {categoryTitle}
              </span>
              {clue.isDailyDouble && (
                <span className="px-3 py-1 rounded-md bg-amber-500/20 border border-amber-400 text-amber-300 font-black uppercase tracking-widest text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{'DAILY DOUBLE'}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-6">
              {phase !== 'DAILY_DOUBLE_WAGER' && (
                <div className="flex items-center gap-2 font-mono font-bold text-xl text-slate-300">
                  <Timer className={timerIconClass} />
                  <span className={timerTextClass}>{timerSeconds}s</span>
                </div>
              )}
              <span className="font-mono font-black text-3xl md:text-4xl text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.4)]">
                {wager !== null ? 'WAGER: ' + wager : displayPoints + ' PTS'}
              </span>
            </div>
          </div>

          {/* Animated Timer Bar */}
          {phase === 'CLUE_OPEN' && (
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden mt-3 border border-slate-800">
              <motion.div
                className={timerBarClass}
                style={{ width: timerPct + '%' }}
              />
            </div>
          )}
        </div>

        {/* Center Stage Content: Daily Double Banner OR Clue Text & Media */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-6xl w-full mx-auto my-6 text-center">
          {phase === 'DAILY_DOUBLE_WAGER' ? (
            <motion.div
              initial={{ scale: 0.5, rotate: -4 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', bounce: 0.45 }}
              className="flex flex-col items-center justify-center p-12 rounded-3xl border-4 border-amber-400 bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950/40 shadow-[0_0_80px_rgba(251,191,36,0.35)]"
            >
              <Sparkles className="w-20 h-20 text-amber-400 mb-4 animate-bounce" />
              <h1 className="font-black text-6xl md:text-8xl uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 drop-shadow-[0_5px_25px_rgba(251,191,36,0.5)]">
                {'DAILY DOUBLE!'}
              </h1>
              {controlTeam && (
                <p className="mt-6 text-2xl md:text-3xl font-bold text-slate-200">
                  {'Locking in wager for '}
                  <span
                    className="underline decoration-4"
                    style={{ color: controlTeam.color }}
                  >
                    {controlTeam.name}
                  </span>
                  {'...'}
                </p>
              )}
            </motion.div>
          ) : (
            <div className="w-full flex flex-col items-center justify-center gap-6">
              <p className="font-bold text-slate-100 text-3xl md:text-5xl lg:text-6xl leading-snug tracking-tight max-w-5xl drop-shadow-md">
                {clue.clueText}
              </p>

              {/* Optional Code Block */}
              {clue.codeSnippet && (
                <pre className="w-full max-w-4xl text-left bg-slate-900/95 border-2 border-cyan-500/40 rounded-2xl p-6 font-mono text-xl md:text-2xl lg:text-3xl text-emerald-300 shadow-[0_0_35px_rgba(6,182,212,0.15)] overflow-x-auto">
                  <code>{clue.codeSnippet}</code>
                </pre>
              )}

              {/* Optional Image */}
              {clue.imageUrl && (
                <img
                  src={clue.imageUrl}
                  alt="Clue visual"
                  className="max-h-[340px] rounded-2xl border-2 border-indigo-500/40 shadow-2xl object-contain"
                />
              )}

              {/* Optional Audio Player */}
              {clue.audioUrl && (
                <div className="flex items-center gap-3 bg-indigo-950/80 border border-cyan-500/40 px-6 py-3 rounded-full">
                  <Volume2 className="w-6 h-6 text-cyan-400 animate-pulse" />
                  <audio controls autoPlay src={clue.audioUrl} className="h-10" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Answer Reveal Banner */}
        <div className="w-full max-w-5xl mx-auto min-h-[96px] flex items-center justify-center">
          {phase === 'ANSWER_REVEALED' && (
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col md:flex-row items-center justify-between gap-4 px-8 py-5 rounded-2xl bg-gradient-to-r from-emerald-950/90 via-slate-900 to-emerald-950/90 border-2 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.3)]"
            >
              <div className="text-center md:text-left">
                <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block">
                  {'CORRECT RESPONSE'}
                </span>
                <p className="text-2xl md:text-4xl font-black text-white tracking-wide mt-0.5">
                  {clue.answerText}
                </p>
              </div>
              {winningTeam && (
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-black text-slate-950 text-lg shrink-0"
                  style={{ backgroundColor: winningTeam.color }}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{'+' + displayPoints + ' ' + winningTeam.name}</span>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};