import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Radio } from 'lucide-react';
import type { BuzzEntry, BuzzerRoundState } from '../../hooks/useBuzzer';

interface StageBuzzerBannerProps {
  buzzedTeam: string | null;
  buzzQueue: BuzzEntry[];
  roundState: BuzzerRoundState;
}

export const StageBuzzerBanner: React.FC<StageBuzzerBannerProps> = ({
  buzzedTeam,
  buzzQueue,
  roundState,
}) => {
  const runnersUp = buzzQueue.slice(1, 3);

  return (
    <AnimatePresence mode="wait">
      {buzzedTeam ? (
        <motion.div
          key={`locked-${buzzedTeam}`}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-4 px-7 py-4 rounded-xl"
          style={{
            background: 'linear-gradient(90deg, rgba(16,30,117,0.95) 0%, rgba(13,19,51,0.98) 100%)',
            border: '2px solid var(--color-gold)',
            boxShadow: '0 0 36px rgba(255,208,38,0.28)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-black uppercase tracking-widest shrink-0"
              style={{ background: 'var(--color-gold)', color: '#05050A' }}
            >
              <Zap className="w-4 h-4 fill-current" />
              1ST BUZZ
            </span>
            <span className="text-3xl md:text-4xl font-black text-white tracking-wide truncate">
              {buzzedTeam}
            </span>
          </div>

          {runnersUp.length > 0 && (
            <div className="flex items-center gap-2.5 shrink-0">
              {runnersUp.map((entry) => (
                <div
                  key={`${entry.rank}-${entry.teamName}`}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: '#E2E8F0',
                  }}
                >
                  <span style={{ color: 'var(--color-gold)' }}>#{entry.rank}</span>
                  <span className="max-w-[180px] truncate">{entry.teamName}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      ) : roundState === 'OPEN' ? (
        <motion.div
          key="armed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest"
          style={{
            background: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.4)',
            color: 'var(--color-award)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Buzzers Armed
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};
