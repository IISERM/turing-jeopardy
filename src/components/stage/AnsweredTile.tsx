import React from 'react';
import { motion } from 'framer-motion';
import type { Team } from '../../types/game';

interface AnsweredTileProps {
  clueId: string;
  winner?: Team;
}

export const AnsweredTile: React.FC<AnsweredTileProps> = ({ clueId, winner }) => {
  return (
    <motion.div
      key={`answered-${clueId}`}
      initial={{ rotateX: 90, opacity: 0 }}
      animate={{ rotateX: 0, opacity: 1 }}
      transition={{ duration: 0.45, type: 'spring', bounce: 0.25 }}
      className="relative flex flex-col items-center justify-center rounded-md p-2 text-center select-none overflow-hidden"
      style={{
        background: 'var(--color-tile-answered)',
        border: winner ? `1px solid ${winner.color}40` : '1px solid rgba(255, 255, 255, 0.05)',
        boxShadow: 'inset 0 0 18px rgba(0, 0, 0, 0.8)',
        transformStyle: 'preserve-3d',
      }}
    >
      {winner ? (
        <span
          className="font-extrabold uppercase tracking-wide leading-tight line-clamp-2 px-1 text-center"
          style={{
            color: winner.color,
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(0.75rem, 1.25vw, 1.2rem)',
            textShadow: `0 0 12px ${winner.color}35`,
          }}
        >
          {winner.name}
        </span>
      ) : (
        <span
          className="font-semibold uppercase tracking-widest text-slate-500 text-center"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(0.6rem, 0.85vw, 0.8rem)',
            letterSpacing: '0.15em',
          }}
        >
          PASSED
        </span>
      )}
    </motion.div>
  );
};
