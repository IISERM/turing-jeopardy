import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Trophy, Lock, Timer } from 'lucide-react';

const FINAL_THINK_MAX = 40;

export const FinalJeopardyStage: React.FC = () => {
  const pack = useGameStore((state) => state.pack);
  const finalPhase = useGameStore((state) => state.finalPhase);
  const finalTimerSeconds = useGameStore((state) => state.finalTimerSeconds ?? FINAL_THINK_MAX);
  const finalTimerRunning = useGameStore((state) => Boolean(state.finalTimerRunning));
  const fj = pack.finalJeopardy;
  const isPreClue = !finalPhase || finalPhase === 'CATEGORY' || finalPhase === 'WAGER';

  const timerPct = Math.max(0, Math.min(100, (finalTimerSeconds / FINAL_THINK_MAX) * 100));
  const timerColor =
    finalTimerSeconds <= 5 && finalTimerRunning
      ? '#EF4444'
      : finalTimerSeconds <= 10
      ? '#F97316'
      : 'var(--color-gold)';

  return (
    <div className="relative flex-1 w-full h-full flex flex-col justify-between p-6 max-w-6xl mx-auto select-none min-h-0">
      {finalPhase === 'CLUE_THINK' && (
        <div className="fixed top-0 left-0 right-0 h-2 z-50" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <motion.div
            className="h-full"
            style={{ width: `${timerPct}%`, background: timerColor, transition: 'background-color 0.5s ease' }}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
        {isPreClue ? (
          <motion.div
            key="pre-clue"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex-1 flex flex-col items-center justify-center gap-6 min-h-0"
          >
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full"
              style={{ background: 'var(--turing-hotpink-soft)', border: '1px solid var(--turing-hotpink-border)' }}
            >
              <Trophy className="w-4 h-4" style={{ color: '#FF5CA8' }} />
              <span className="text-xs font-black uppercase tracking-widest text-[#FF5CA8]">
                Final Jeopardy
              </span>
            </div>

            <div
              className="w-full p-8 rounded-md text-center"
              style={{
                background: 'var(--color-cat-header)',
                border: '2px solid var(--color-cat-border)',
                borderBottom: '4px solid var(--color-cat-border)',
              }}
            >
              <span className="text-xs font-extrabold uppercase tracking-widest block mb-2 text-[#FF5CA8]">
                Final Category
              </span>
              <h1 className="font-black text-3xl md:text-5xl text-white uppercase tracking-wider leading-tight">
                {fj.categoryTitle}
              </h1>
            </div>

            <div
              className="flex flex-col items-center justify-center p-8 rounded-md max-w-xl w-full"
              style={{ background: 'var(--color-tile-active)', border: '2px solid var(--color-tile-border)' }}
            >
              <Lock className="w-12 h-12 mb-3 animate-pulse" style={{ color: '#FFFFFF' }} />
              <h2 className="text-xl md:text-2xl font-black text-white text-center leading-snug uppercase tracking-wide">
                {finalPhase === 'WAGER' ? 'Place Your Wagers' : 'Get Ready for Final Jeopardy'}
              </h2>
              <p className="mt-2 text-sm text-white/60 text-center">
                Wagers must be between 0 and your current score.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="clue-active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between items-center w-full min-h-0 py-2 gap-4"
          >
            {/* Top Compact Category Bar */}
            <div
              className="w-full py-2.5 px-6 rounded-md flex items-center justify-between shrink-0"
              style={{
                background: 'var(--color-cat-header)',
                border: '1px solid var(--color-cat-border)',
                borderBottom: '2px solid var(--color-cat-border)',
              }}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 shrink-0" style={{ color: '#FF5CA8' }} />
                <span className="text-xs font-black uppercase tracking-widest text-[#FF5CA8]">
                  Final Jeopardy
                </span>
              </div>
              <span className="text-sm md:text-base font-extrabold text-white uppercase tracking-wider truncate">
                {fj.categoryTitle}
              </span>
            </div>

            {/* Clue Reading Area */}
            <div className="flex-1 flex flex-col items-center justify-center w-full px-4 min-h-0">
              <p
                className="font-bold text-white text-center leading-[1.25]"
                style={{
                  fontFamily: 'var(--font-clue)',
                  fontSize: 'clamp(1.85rem, 3.6vw, 3.35rem)',
                  maxWidth: '42ch',
                }}
              >
                {fj.clueText}
              </p>

              {fj.codeSnippet && (
                <pre
                  className="w-full max-w-3xl mt-4 text-left rounded-md p-4 font-mono text-lg md:text-xl overflow-x-auto"
                  style={{
                    background: 'var(--color-studio-black)',
                    border: '2px solid var(--color-tile-border)',
                    color: '#6EE7B7',
                  }}
                >
                  <code>{fj.codeSnippet}</code>
                </pre>
              )}
            </div>

            {/* Bottom Status / Answer Area */}
            <div className="shrink-0 w-full flex items-center justify-center pb-2">
              {finalPhase === 'CLUE_THINK' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 px-6 py-2.5 rounded-md"
                  style={{
                    background: 'var(--color-cat-header)',
                    border: '2px solid var(--turing-hotpink)',
                    color: '#FFFFFF',
                  }}
                >
                  <Timer
                    className={`w-5 h-5 ${finalTimerRunning ? 'animate-pulse' : 'opacity-60'}`}
                    style={{ color: timerColor }}
                  />
                  <span className="text-sm md:text-base font-black uppercase tracking-wider tabular-nums">
                    {finalTimerSeconds > 0
                      ? `40 Seconds — Write Your Answer · ${finalTimerSeconds}s`
                      : "Time's Up — Pens Down"}
                  </span>
                </motion.div>
              )}

              {finalPhase === 'REVEAL' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="w-full max-w-4xl p-5 md:p-6 rounded-md text-center"
                  style={{
                    background: 'var(--color-clue-modal)',
                    border: '2px solid var(--turing-hotpink)',
                  }}
                >
                  <span
                    className="text-xs md:text-sm font-black uppercase tracking-widest block mb-1 text-[#FF70B3]"
                    style={{ filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.85))' }}
                  >
                    Correct Answer
                  </span>
                  <p className="text-2xl md:text-4xl font-black text-white uppercase tracking-wide">
                    {fj.answerText}
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
