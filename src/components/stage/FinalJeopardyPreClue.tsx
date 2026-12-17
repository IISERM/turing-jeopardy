import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import { TactilePillButton } from '../ui/TactilePillButton';

interface FinalJeopardyPreClueProps {
  phase: 'TITLE' | 'CATEGORY' | 'WAGER';
  categoryTitle: string;
}

const DROP_IN_TRANSITION = {
  y: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
  opacity: { duration: 0.36, ease: 'easeOut' as const },
  filter: { duration: 0.4, ease: 'easeOut' as const },
};

const PUSH_OUT_EXIT = {
  opacity: 0,
  y: 96,
  filter: 'blur(16px)',
  transition: {
    y: { duration: 0.32, ease: [0.4, 0, 0.2, 1] as const },
    opacity: { duration: 0.26, ease: 'easeIn' as const },
    filter: { duration: 0.3, ease: 'easeIn' as const },
  },
};

export const FinalJeopardyPreClue: React.FC<FinalJeopardyPreClueProps> = ({
  phase,
  categoryTitle,
}) => {
  const isTitle = phase === 'TITLE';

  return (
    <div className="flex-1 w-full grid place-items-center min-h-0 px-6">
      <AnimatePresence mode="wait">
        {isTitle ? (
          <motion.div
            key="fj-title"
            initial={{ opacity: 0, y: -88, filter: 'blur(16px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={PUSH_OUT_EXIT}
            transition={DROP_IN_TRANSITION}
            className="col-start-1 row-start-1 flex items-center justify-center text-center"
          >
            <h1
              className="font-black uppercase tracking-tight text-white leading-none"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(3.25rem, 7.2vw, 6.75rem)',
                textShadow: '0 4px 0 rgba(0,0,0,0.85)',
              }}
            >
              Final Jeopardy
            </h1>
          </motion.div>
        ) : (
          <motion.div
            key="fj-category-wager"
            initial={{ opacity: 0, y: -88, filter: 'blur(16px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={PUSH_OUT_EXIT}
            transition={DROP_IN_TRANSITION}
            className="col-start-1 row-start-1 w-full flex flex-col items-center justify-center text-center"
          >
            <motion.div
              layout="position"
              transition={{ layout: { duration: 0.34, ease: [0.16, 1, 0.3, 1] } }}
              className="flex flex-col items-center text-center"
            >
              <span
                className="text-xs md:text-sm font-extrabold uppercase tracking-[0.22em] mb-3 text-white/80"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Final Category
              </span>

              <h1
                className="font-black uppercase tracking-tight text-white leading-[1.08] max-w-[20ch]"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.75rem, 5.5vw, 5.25rem)',
                  textShadow: '0 4px 0 rgba(0,0,0,0.85)',
                }}
              >
                {categoryTitle}
              </h1>

              <div
                className="h-1.5 w-20 rounded-full mt-5"
                style={{ background: 'var(--color-gold)' }}
              />
            </motion.div>

            <AnimatePresence>
              {phase === 'WAGER' && (
                <motion.div
                  key="fj-wager-pill"
                  initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
                  transition={{
                    y: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.3, ease: 'easeOut' },
                    filter: { duration: 0.34, ease: 'easeOut' },
                  }}
                  className="mt-9"
                  style={
                    {
                      '--pill-3d-border': 'var(--color-cat-header)',
                      '--pill-3d-drop': 'var(--color-cat-header)',
                    } as React.CSSProperties
                  }
                >
                  <TactilePillButton
                    interactive={false}
                    size="lg"
                    className="uppercase tracking-wider"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Lock In Your Wagers</span>
                  </TactilePillButton>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
