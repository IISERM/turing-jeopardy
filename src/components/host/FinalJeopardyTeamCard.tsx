import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Team } from '../../types/game';
import type { ProbableMatchResult } from '../../utils/finalJeopardy';
import { useScoreFeedback } from '../../hooks/useScoreFeedback';
import {
  AnimatedHostScore,
  ScoreDeltaPill,
  ScoreFlashOverlay,
  useScorePulseControls,
} from './ScoreFeedbackEffects';

interface FinalJeopardyTeamCardProps {
  team: Team;
  rank: number;
  match?: ProbableMatchResult;
  wagerSubmitted?: boolean;
  onUpdateWager: (wager: number) => void;
  onAdjustScore: (delta: number) => void;
}

export const FinalJeopardyTeamCard: React.FC<FinalJeopardyTeamCardProps> = ({
  team,
  rank,
  match,
  wagerSubmitted = false,
  onUpdateWager,
  onAdjustScore,
}) => {
  const wager = team.finalWager ?? 0;
  const submittedAnswer = (team.finalAnswer ?? '').trim();
  const isLikelyCorrect = !!match?.isLikelyCorrect;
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
        className={`relative overflow-hidden h-full p-2.5 flex flex-col gap-2 transition-colors duration-200 ${
          isLikelyCorrect ? 'ring-1 ring-emerald-500/60' : ''
        }`}
        style={{
          background: isLikelyCorrect ? 'rgba(16, 185, 129, 0.12)' : 'var(--host-surface-2)',
          borderRadius: 'var(--radius-card-inner)',
        }}
      >
        <ScoreFlashOverlay
          isFlashing={isFlashing}
          isPositive={isPositive}
          feedbackKey={feedbackKey}
        />

        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="font-bold text-xs truncate" style={{ color: team.color }}>
            #{rank} {team.name}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <ScoreDeltaPill delta={activeDelta} feedbackKey={feedbackKey} size="sm" />
            <AnimatedHostScore
              value={team.score}
              isFlashing={isFlashing}
              activeDelta={activeDelta}
              feedbackKey={feedbackKey}
              className="text-xs font-semibold"
              defaultColor="rgba(255, 255, 255, 0.5)"
              suffix=" pts"
            />
          </div>
        </div>

        {/* Submitted Final Jeopardy Answer */}
        <div
          className="px-2.5 py-1.5 rounded-xl flex flex-col gap-1 min-h-[2.75rem] justify-center"
          style={{
            background: isLikelyCorrect ? 'rgba(16, 185, 129, 0.16)' : 'var(--host-surface-3)',
          }}
        >
          {submittedAnswer ? (
            <>
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: isLikelyCorrect ? 'var(--color-award)' : 'rgba(255, 255, 255, 0.4)' }}
                >
                  {isLikelyCorrect ? 'Likely Match' : 'Submitted'}
                </span>
                {isLikelyCorrect && match?.matchedToken && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-award max-w-[120px] truncate">
                    <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                    {match.matchedToken}
                  </span>
                )}
              </div>
              <p
                className={`text-xs font-semibold leading-snug break-words ${
                  isLikelyCorrect ? 'text-emerald-200' : 'text-white/90'
                }`}
              >
                {submittedAnswer}
              </p>
            </>
          ) : (
            <span className="text-[11px] italic" style={{ color: 'rgba(255, 255, 255, 0.32)' }}>
              No answer yet
            </span>
          )}
        </div>

        {/* Uniform-sized Wager Input and Award/Deduct Buttons */}
        <div className="flex items-center gap-1.5 pt-0.5 mt-auto">
          <div className="relative flex-1 min-w-0">
            <input
              type="number"
              min={0}
              value={wager}
              aria-label={`Final wager for ${team.name}`}
              onChange={(e) => onUpdateWager(Math.max(0, Number(e.target.value)))}
              placeholder="Wager"
              className={`w-full px-3.5 py-1.5 rounded-full text-xs tabular-nums font-bold text-gold focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                wagerSubmitted ? 'pr-7' : ''
              }`}
              style={{ background: 'var(--host-surface-3)' }}
            />
            {wagerSubmitted && (
              <span
                className="w-2 h-2 rounded-full bg-award absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                title="Wager submitted by team"
              />
            )}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onAdjustScore(wager)}
            aria-label={`Award final wager of ${wager} to ${team.name}`}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-sm font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-award transition-colors duration-200 ease-in-out"
            title="Award Final Wager (+)"
          >
            +
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onAdjustScore(-wager)}
            aria-label={`Deduct final wager of ${wager} from ${team.name}`}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-sm font-bold bg-rose-500/15 hover:bg-rose-500/25 text-deduct transition-colors duration-200 ease-in-out"
            title="Deduct Final Wager (-)"
          >
            −
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
