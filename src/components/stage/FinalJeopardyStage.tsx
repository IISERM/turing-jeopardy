import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Trophy, Lock, Sparkles } from 'lucide-react';

export const FinalJeopardyStage: React.FC = () => {
  const pack = useGameStore((state) => state.pack);
  const finalPhase = useGameStore((state) => state.finalPhase);
  const fj = pack.finalJeopardy;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-6xl mx-auto w-full text-center select-none">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 font-mono text-sm uppercase tracking-widest mb-4">
        <Trophy className="w-4 h-4 shrink-0" />
        <span>FINAL JEOPARDY ROUND</span>
      </div>

      {/* Category Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full p-6 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-2 border-cyan-400/50 shadow-[0_0_40px_rgba(6,182,212,0.2)] mb-8"
      >
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 block mb-1">
          FINAL CATEGORY
        </span>
        <h1 className="font-black text-3xl md:text-5xl text-white uppercase tracking-wider">
          {fj.categoryTitle}
        </h1>
      </motion.div>

      {/* Phase-Specific Stage Content */}
      <div className="flex-1 w-full flex flex-col items-center justify-center">
        {(!finalPhase || finalPhase === 'CATEGORY' || finalPhase === 'WAGER') && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center p-10 rounded-3xl border border-slate-800 bg-slate-900/60 max-w-xl"
          >
            <Lock className="w-16 h-16 text-amber-400 mb-4 animate-pulse" />
            <h2 className="text-2xl md:text-3xl font-bold text-slate-200">
              {finalPhase === 'WAGER'
                ? 'Teams: Lock In Your Final Wagers Now!'
                : 'Prepare for the Final Clue'}
            </h2>
            <p className="text-slate-400 mt-2 text-base">
              Wagers must be between 0 and your current total score.
            </p>
          </motion.div>
        )}

        {(finalPhase === 'CLUE_THINK' || finalPhase === 'REVEAL') && (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full flex flex-col items-center gap-6"
          >
            <p className="font-bold text-slate-100 text-3xl md:text-5xl leading-snug max-w-5xl">
              {fj.clueText}
            </p>

            {fj.codeSnippet && (
              <pre className="w-full max-w-4xl text-left bg-slate-900 border-2 border-cyan-500/40 rounded-2xl p-6 font-mono text-2xl text-emerald-300">
                <code>{fj.codeSnippet}</code>
              </pre>
            )}

            {finalPhase === 'CLUE_THINK' && (
              <div className="mt-4 flex items-center gap-2 px-5 py-2 rounded-full bg-cyan-500/20 border border-cyan-400 text-cyan-300 font-mono text-lg animate-pulse">
                <Sparkles className="w-5 h-5" />
                <span>30 SECONDS — WRITE YOUR FINAL RESPONSE</span>
              </div>
            )}

            {finalPhase === 'REVEAL' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-4xl mt-4 p-6 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.3)]"
              >
                <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block">
                  FINAL JEOPARDY ANSWER
                </span>
                <p className="text-3xl md:text-4xl font-black text-white mt-1">
                  {fj.answerText}
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};