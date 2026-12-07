import React from 'react';
import { motion } from 'framer-motion';
import { Team } from '../../types/game';
import { Crown, Trash2 } from 'lucide-react';
import { useScoreFeedback } from '../../hooks/useScoreFeedback';
import {
  AnimatedHostScore,
  ScoreDeltaPill,
  ScoreFlashOverlay,
  useScorePulseControls,
} from './ScoreFeedbackEffects';

interface TeamCardProps {
  team: Team;
  rank: number;
  hasControl: boolean;
  canRemove: boolean;
  onUpdate: (updates: Partial<Team>) => void;
  onAdjustScore: (delta: number) => void;
  onSetControl: () => void;
  onRemove: () => void;
  onInputFocus?: () => void;
  onInputBlur?: () => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({
  team,
  rank,
  hasControl,
  canRemove,
  onUpdate,
  onAdjustScore,
  onSetControl,
  onRemove,
  onInputFocus,
  onInputBlur,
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
      className="shrink-0"
    >
      <motion.div
        animate={pulseControls}
        className="relative flex flex-col overflow-hidden transition-colors duration-200 ease-in-out"
        style={{
          background: 'var(--host-surface-2)',
          borderRadius: 'var(--radius-card-inner)',
          boxShadow: hasControl ? `inset 0 0 0 2px ${team.color}` : 'none',
        }}
      >
        <ScoreFlashOverlay
          isFlashing={isFlashing}
          isPositive={isPositive}
          feedbackKey={feedbackKey}
        />

        {/* Active board-control gold top bar */}
        {hasControl && (
          <div className="h-0.5 w-full" style={{ background: 'var(--color-gold)' }} />
        )}

        {/* ── Line 1: Rank + Color dot + Full editable team name + Delta + Score + Crown + Delete ── */}
        <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5 min-w-0">
          <span
            className="text-[11px] font-black tabular-nums shrink-0 w-6 text-center"
            style={{ color: rank <= 8 ? 'var(--color-gold)' : 'rgba(255, 255, 255, 0.4)' }}
            title={rank <= 8 ? `Rank #${rank} (Shown on Stage)` : `Rank #${rank} (Off-stage)`}
          >
            #{rank}
          </span>

          <input
            type="color"
            value={team.color}
            onChange={(e) => onUpdate({ color: e.target.value })}
            className="w-5 h-5 rounded-full cursor-pointer shrink-0 border-0 bg-transparent"
            title="Change Team Color"
            aria-label={`Change color for ${team.name}`}
          />

          <input
            type="text"
            value={team.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            onFocus={onInputFocus}
            onBlur={onInputBlur}
            aria-label={`Edit name for ${team.name}`}
            className="flex-1 min-w-0 bg-transparent text-sm font-bold rounded-full px-3 py-1 focus:bg-white/5 focus:ring-1 focus:ring-turing-hotpink/50 focus:outline-none"
            style={{ color: team.color }}
          />

          <ScoreDeltaPill delta={activeDelta} feedbackKey={feedbackKey} />

          <AnimatedHostScore
            value={team.score}
            isFlashing={isFlashing}
            activeDelta={activeDelta}
            feedbackKey={feedbackKey}
            className="shrink-0 text-base font-black text-right"
            style={{ minWidth: '3.5rem' }}
          />

          <button
            type="button"
            onClick={onSetControl}
            aria-label={`Give board control to ${team.name}`}
            className="shrink-0 p-1.5 rounded-full transition-colors duration-200 ease-in-out"
            style={{
              background: hasControl ? 'rgba(255,208,38,0.18)' : 'var(--host-surface-3)',
              color: hasControl ? 'var(--color-gold)' : 'rgba(255, 255, 255, 0.45)',
            }}
            title="Give Board Control"
          >
            <Crown className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Remove team ${team.name}`}
            className="shrink-0 p-1.5 rounded-full transition-colors duration-200 ease-in-out text-white/40 hover:text-rose-400 disabled:opacity-25"
            title="Remove Team"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ── Line 2: Score adjustment controls ── */}
        <div className="flex items-center gap-1.5 px-3 pb-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onAdjustScore(-100)}
            aria-label={`Deduct 100 points from ${team.name}`}
            className="px-3 py-1 rounded-full text-xs font-bold transition-colors duration-200 ease-in-out bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 min-h-[30px]"
          >
            −100
          </motion.button>

          <input
            type="number"
            step={100}
            value={team.score}
            aria-label={`Score for ${team.name}`}
            onChange={(e) => onUpdate({ score: Number(e.target.value) || 0 })}
            onFocus={onInputFocus}
            onBlur={onInputBlur}
            className="flex-1 min-w-0 px-3.5 py-1.5 rounded-full text-center text-sm font-black tabular-nums focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            style={{
              background: 'var(--host-surface-3)',
              color: team.score < 0 ? 'var(--color-deduct)' : '#F1F5F9',
            }}
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onAdjustScore(100)}
            aria-label={`Award 100 points to ${team.name}`}
            className="px-3 py-1 rounded-full text-xs font-bold transition-colors duration-200 ease-in-out bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 min-h-[30px]"
          >
            +100
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
