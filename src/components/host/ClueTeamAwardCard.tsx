import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, X } from 'lucide-react';
import { Team } from '../../types/game';
import { useScoreFeedback } from '../../hooks/useScoreFeedback';
import {
  AnimatedHostScore,
  ScoreDeltaPill,
  ScoreFlashOverlay,
  useScorePulseControls,
} from './ScoreFeedbackEffects';

interface ClueTeamAwardCardProps {
  team: Team;
  effectivePoints: number;
  isBuzzed: boolean;
  alreadyDeducted: boolean;
  hasControl: boolean;
  onAdjudicate: (isCorrect: boolean) => void;
}

export const ClueTeamAwardCard: React.FC<ClueTeamAwardCardProps> = ({
  team,
  effectivePoints,
  isBuzzed,
  alreadyDeducted,
  hasControl,
  onAdjudicate,
}) => {
  const { isFlashing, activeDelta, feedbackKey } = useScoreFeedback(
    team.lastDelta,
    team.lastDeltaTimestamp
  );
  const pulseControls = useScorePulseControls(activeDelta, feedbackKey);
  const isPositive = (activeDelta ?? 0) > 0;

  return (
    <motion.div
      layout="position"
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="min-w-0 h-full"
    >
      <motion.div
        animate={pulseControls}
        className="relative overflow-hidden h-full flex flex-col justify-between p-2.5 gap-2"
        style={{
          borderRadius: 'var(--radius-card-inner)',
          background: isBuzzed
            ? 'rgba(255,208,38,0.12)'
            : alreadyDeducted
              ? 'rgba(244,63,94,0.1)'
              : 'var(--host-surface-2)',
          boxShadow: isBuzzed
            ? 'inset 0 0 0 1.5px var(--color-gold)'
            : hasControl && !alreadyDeducted
              ? `inset 0 0 0 1px ${team.color}55`
              : 'none',
        }}
      >
        <ScoreFlashOverlay
          isFlashing={isFlashing}
          isPositive={isPositive}
          feedbackKey={feedbackKey}
        />

        <div className="flex items-center justify-between gap-1 min-w-0">
          <span
            className={`font-bold text-xs truncate ${alreadyDeducted && !isBuzzed ? 'opacity-60' : ''}`}
            style={{ color: team.color }}
          >
            {team.name}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <ScoreDeltaPill delta={activeDelta} feedbackKey={feedbackKey} size="sm" />
            {isBuzzed ? (
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-gold text-black shrink-0">
                BUZZED
              </span>
            ) : alreadyDeducted ? (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-deduct shrink-0">
                <Lock className="w-2.5 h-2.5" /> LOCKED OUT
              </span>
            ) : (
              <AnimatedHostScore
                value={team.score}
                isFlashing={isFlashing}
                activeDelta={activeDelta}
                feedbackKey={feedbackKey}
                className="text-xs font-bold"
                defaultColor="rgba(255, 255, 255, 0.55)"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => onAdjudicate(true)}
            aria-label={`Award ${effectivePoints} points to ${team.name}`}
            className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full font-bold text-xs bg-emerald-500/15 hover:bg-emerald-500/25 text-award transition-colors duration-200 ease-in-out min-h-[32px]"
          >
            <Check className="w-3 h-3" /> +{effectivePoints}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => onAdjudicate(false)}
            disabled={alreadyDeducted}
            aria-label={`Deduct ${effectivePoints} points from ${team.name}`}
            className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full font-bold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-deduct disabled:opacity-30 transition-colors duration-200 ease-in-out min-h-[32px]"
          >
            <X className="w-3 h-3" /> −{effectivePoints}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
