import React from 'react';
import { motion } from 'framer-motion';
import { Team } from '../../types/game';

interface Props {
  controlTeam: Team | undefined;
}

const POP_SPRING = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 22,
  mass: 0.85,
};

/**
 * Tactile "DAILY DOUBLE" broadcast placard with popping physical momentum.
 */
export const DailyDoubleBanner: React.FC<Props> = ({ controlTeam }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.72, y: 40 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{
      ...POP_SPRING,
      opacity: { duration: 0.12, ease: 'easeOut' },
    }}
    className="flex flex-col items-center justify-center px-16 py-12 rounded-2xl max-w-3xl"
    style={{
      background: 'var(--color-tile-active)',
      border: '2px solid var(--color-tile-border)',
      fontFamily: 'var(--font-display)',
    }}
  >
    <motion.h1
      initial={{ opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 24,
        delay: 0.05,
        opacity: { duration: 0.12, delay: 0.05 },
      }}
      className="font-black text-6xl md:text-7xl uppercase tracking-tight text-white"
    >
      DAILY DOUBLE
    </motion.h1>

    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 480,
        damping: 26,
        delay: 0.09,
        opacity: { duration: 0.1, delay: 0.09 },
      }}
      className="h-1.5 w-24 rounded-full mt-5"
      style={{ background: 'var(--color-gold)' }}
    />

    {controlTeam && (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          type: 'spring',
          stiffness: 460,
          damping: 24,
          delay: 0.14,
          opacity: { duration: 0.14, delay: 0.14 },
        }}
        className="mt-7 inline-flex items-center gap-3 px-6 py-2.5 rounded-full text-xl md:text-2xl"
        style={{
          background: 'var(--color-cat-header)',
          border: '1.5px solid var(--color-tile-border)',
          fontFamily: 'var(--font-clue)',
        }}
      >
        <span
          className="w-3.5 h-3.5 rounded-full shrink-0"
          style={{ backgroundColor: controlTeam.color }}
        />
        <span className="font-bold text-white">{controlTeam.name}</span>
        <span className="font-medium text-white/85">is setting their wager</span>
      </motion.div>
    )}
  </motion.div>
);
