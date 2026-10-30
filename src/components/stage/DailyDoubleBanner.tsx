import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Team } from '../../types/game';

interface Props {
  controlTeam: Team | undefined;
}

/**
 * Kinetic "DAILY DOUBLE!" dramatic stinger banner.
 * Slams the title onto the screen (scale: 2.5→1 spring bounce).
 */
export const DailyDoubleBanner: React.FC<Props> = ({ controlTeam }) => (
  <motion.div
    initial={{ scale: 2.5, opacity: 0, rotate: -6 }}
    animate={{ scale: 1, opacity: 1, rotate: 0 }}
    transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.8 }}
    className="flex flex-col items-center justify-center px-16 py-12 rounded-2xl"
    style={{
      background: 'linear-gradient(135deg, #14248A 0%, #1D33B8 50%, #0D1333 100%)',
      border: '4px solid var(--color-gold)',
      boxShadow: '0 0 80px rgba(255,208,38,0.3)',
    }}
  >
    <Sparkles
      className="w-16 h-16 mb-4 animate-bounce"
      style={{ color: 'var(--color-gold)' }}
    />
    <motion.h1
      initial={{ letterSpacing: '0.5em', opacity: 0 }}
      animate={{ letterSpacing: '-0.04em', opacity: 1 }}
      transition={{ delay: 0.15, duration: 0.45, ease: 'easeOut' }}
      className="font-black text-7xl uppercase"
      style={{
        fontFamily: 'var(--font-display)',
        color: 'var(--color-gold)',
        filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.85))',
      }}
    >
      DAILY DOUBLE!
    </motion.h1>
    {controlTeam && (
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
        className="mt-6 text-2xl font-bold"
        style={{ fontFamily: 'var(--font-clue)', color: '#CBD5E1' }}
      >
        Locking in wager for{' '}
        <span
          style={{
            color: controlTeam.color,
            textDecoration: 'underline',
            textDecorationThickness: '3px',
          }}
        >
          {controlTeam.name}
        </span>
        …
      </motion.p>
    )}
  </motion.div>
);
