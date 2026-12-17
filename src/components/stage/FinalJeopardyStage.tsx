import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { FinalJeopardyPreClue } from './FinalJeopardyPreClue';
import { FinalJeopardyClueView } from './FinalJeopardyClueView';

export const FinalJeopardyStage: React.FC = () => {
  const pack = useGameStore((state) => state.pack);
  const finalPhase = useGameStore((state) => state.finalPhase);
  const finalTimerSeconds = useGameStore((state) => state.finalTimerSeconds ?? 30);
  const finalTimerMax = useGameStore((state) => state.finalTimerMax ?? 30);
  const finalTimerRunning = useGameStore((state) => state.finalTimerRunning ?? false);

  const fj = pack.finalJeopardy;
  const resolvedPhase = finalPhase ?? 'TITLE';
  const isPreClue =
    resolvedPhase === 'TITLE' || resolvedPhase === 'CATEGORY' || resolvedPhase === 'WAGER';

  return (
    <div
      className="flex-1 w-full h-full flex flex-col select-none min-h-0 overflow-hidden"
      style={{ background: 'var(--color-tile-active)' }}
    >
      <AnimatePresence mode="wait">
        {isPreClue ? (
          <motion.div
            key="pre-clue"
            exit={{ opacity: 0, filter: 'blur(16px)' }}
            transition={{ duration: 0.34, ease: 'easeInOut' }}
            className="flex-1 w-full flex flex-col min-h-0"
          >
            <FinalJeopardyPreClue
              phase={resolvedPhase}
              categoryTitle={fj.categoryTitle}
            />
          </motion.div>
        ) : (
          <motion.div
            key="clue-stage"
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(14px)' }}
            transition={{ duration: 0.28, ease: 'easeIn' }}
            className="flex-1 w-full flex flex-col min-h-0"
          >
            <FinalJeopardyClueView
              phase={resolvedPhase === 'REVEAL' ? 'REVEAL' : 'CLUE_THINK'}
              clue={fj}
              timerSeconds={finalTimerSeconds}
              timerMax={finalTimerMax}
              timerRunning={finalTimerRunning}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
