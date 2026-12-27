import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer } from 'lucide-react';
import { FinalJeopardyClue } from '../../types/game';
import { FinalJeopardyResponsesGrid } from './FinalJeopardyResponsesGrid';

interface FinalJeopardyClueViewProps {
  phase: 'CLUE_THINK' | 'REVEAL';
  clue: FinalJeopardyClue;
  timerSeconds: number;
  timerMax: number;
  timerRunning: boolean;
}

export const FinalJeopardyClueView: React.FC<FinalJeopardyClueViewProps> = ({
  phase,
  clue,
  timerSeconds,
  timerMax,
  timerRunning,
}) => {
  const timerStarted = timerRunning || timerSeconds < timerMax;
  const showTimer = phase === 'CLUE_THINK' && timerStarted;
  const timerPct = timerMax > 0 ? Math.max(0, Math.min(100, (timerSeconds / timerMax) * 100)) : 0;
  const timerBarColor =
    timerSeconds <= 3 && timerRunning
      ? 'var(--color-deduct)'
      : timerSeconds <= 8
      ? 'var(--color-daily-double)'
      : 'var(--color-gold)';

  return (
    <div className="relative flex-1 w-full h-full flex flex-col items-center justify-center px-8 py-6 min-h-0">
      {/* ── Top Countdown Bar & Readout (only shown once Host starts timer) ── */}
      <AnimatePresence>
        {showTimer && (
          <>
            <motion.div
              key="fj-timer-bar"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed top-0 left-0 right-0 h-2 z-30"
              style={{ background: 'rgba(0,0,0,0.4)' }}
            >
              <div
                className="h-full"
                style={{ width: `${timerPct}%`, background: timerBarColor }}
              />
            </motion.div>

            <motion.div
              key="fj-timer-readout"
              initial={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="absolute top-5 right-8 flex items-center gap-2 font-black text-2xl tabular-nums"
              style={{
                fontFamily: 'var(--font-display)',
                color:
                  timerSeconds === 0 || (timerSeconds <= 5 && timerRunning)
                    ? 'var(--color-gold)'
                    : '#FFFFFF',
              }}
            >
              <Timer className="w-5 h-5 opacity-80" />
              <span>{timerSeconds > 0 ? `${timerSeconds}s` : "Time's Up"}</span>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Centered Clue + Pop-up Answer Stack ── */}
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center min-h-0">
        <motion.div
          layout="position"
          transition={{ layout: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
          className="w-full flex flex-col items-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.52, filter: 'blur(14px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{
              scale: { type: 'spring', stiffness: 560, damping: 28, mass: 0.75 },
              opacity: { duration: 0.2, ease: 'easeOut' },
              filter: { duration: 0.24, ease: 'easeOut' },
            }}
            className="w-full flex flex-col items-center gap-5 text-center"
          >
            <p
              className="font-bold text-white text-center leading-[1.24]"
              style={{
                fontFamily: 'var(--font-clue)',
                fontSize: 'clamp(1.85rem, 3.6vw, 3.35rem)',
                maxWidth: '40ch',
              }}
            >
              {clue.clueText}
            </p>

            {clue.codeSnippet && (
              <pre
                className="w-full max-w-3xl text-left rounded-xl p-5 font-mono text-lg md:text-xl overflow-x-auto"
                style={{
                  background: 'var(--color-studio-black)',
                  border: '2px solid var(--color-cat-header)',
                  color: 'var(--color-award)',
                }}
              >
                <code>{clue.codeSnippet}</code>
              </pre>
            )}

            {clue.imageUrl && (
              <img
                src={clue.imageUrl}
                alt="Final Jeopardy clue visual"
                className="max-h-[240px] rounded-xl object-contain"
                style={{ border: '2px solid var(--color-cat-header)' }}
              />
            )}
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {phase === 'REVEAL' && (
            <motion.div
              key="fj-answer-box"
              initial={{ opacity: 0, y: 36, scale: 0.72, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{
                opacity: 0,
                y: 20,
                scale: 0.88,
                filter: 'blur(10px)',
                transition: { duration: 0.22, ease: 'easeIn' },
              }}
              transition={{
                scale: { type: 'spring', stiffness: 520, damping: 21, mass: 0.82 },
                y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.2, ease: 'easeOut' },
                filter: { duration: 0.22, ease: 'easeOut' },
              }}
              className="mt-8 w-full max-w-4xl rounded-2xl px-8 py-6 md:px-12 md:py-7 text-center"
              style={{
                background: 'var(--color-tile-answered)',
                border: '2px solid var(--color-award)',
                borderBottomWidth: '6px',
                borderBottomColor: 'var(--color-award)',
              }}
            >
              <span
                className="text-xs md:text-sm font-extrabold uppercase tracking-[0.2em] block mb-1.5"
                style={{ color: 'var(--color-award)', fontFamily: 'var(--font-display)' }}
              >
                Correct Answer
              </span>
              <p
                className="text-2xl md:text-4xl font-black text-white tracking-wide leading-tight"
                style={{
                  fontFamily: 'var(--font-display)',
                  textShadow: '0 2px 0 rgba(0,0,0,0.6)',
                }}
              >
                {clue.answerText}
              </p>
            </motion.div>
          )}
          {phase === 'REVEAL' && <FinalJeopardyResponsesGrid key="fj-responses-grid" />}
        </AnimatePresence>
      </div>
    </div>
  );
};
