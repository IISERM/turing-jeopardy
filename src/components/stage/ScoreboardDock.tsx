import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { AnimatedScore } from './AnimatedScore';
import { STAGE_PODIUM_LIMIT, getSortedTeamsWithRank } from '../../utils/teams';

/** Wrong-answer horizontal shake keyframes (2.4) */
const shakeVariants = {
  idle: { x: 0 },
  shake: {
    x: [0, -10, 10, -8, 8, -4, 4, 0],
    transition: { duration: 0.35, ease: 'easeInOut' },
  },
};

/** Correct-answer upward pulse (2.4) */
const correctPulseVariants = {
  idle: { y: 0 },
  pulse: {
    y: [0, -6, 0],
    transition: { duration: 0.35, ease: 'easeOut' },
  },
};

const SHAKE_WINDOW = 1200;   // ms after a wrong deduction to show shake
const DELTA_WINDOW = 4500;   // ms to show floating delta

export const ScoreboardDock: React.FC = () => {
  const teams = useGameStore((state) => state.teams);
  const boardControlTeamId = useGameStore((state) => state.boardControlTeamId);
  const topTeams = useMemo(
    () => getSortedTeamsWithRank(teams).slice(0, STAGE_PODIUM_LIMIT),
    [teams]
  );

  return (
    <footer
      className="w-full h-24 shrink-0 z-20 px-3 pb-3 pt-2 grid grid-flow-col auto-cols-fr gap-3"
      style={{
        background: 'var(--color-dock-bg)',
        borderTop: '2px solid var(--color-dock-border)',
        fontFamily: 'var(--font-display)',
      }}
    >
      {topTeams.map(({ team, rank }) => {
        const hasControl = team.id === boardControlTeamId;
        const now = Date.now();

        const showDelta =
          team.lastDelta !== undefined &&
          team.lastDeltaTimestamp !== undefined &&
          now - team.lastDeltaTimestamp < DELTA_WINDOW;

        const isWrong =
          team.lastDelta !== undefined &&
          team.lastDelta < 0 &&
          team.lastDeltaTimestamp !== undefined &&
          now - team.lastDeltaTimestamp < SHAKE_WINDOW;

        const isCorrect =
          team.lastDelta !== undefined &&
          team.lastDelta > 0 &&
          team.lastDeltaTimestamp !== undefined &&
          now - team.lastDeltaTimestamp < SHAKE_WINDOW;

        return (
          <motion.div
            key={team.id}
            layout
            variants={isWrong ? shakeVariants : isCorrect ? correctPulseVariants : undefined}
            animate={isWrong ? 'shake' : isCorrect ? 'pulse' : 'idle'}
            className="relative flex items-stretch rounded-md overflow-hidden"
            style={{
              background: hasControl ? '#260818' : '#12060D',
              border: hasControl
                ? '2px solid var(--turing-hotpink)'
                : '1px solid var(--color-dock-border)',
            }}
          >
            {/* ── Sliding hotpink board-control ring (layoutId 2.4) ── */}
            {hasControl && (
              <motion.div
                layoutId="board-control-ring"
                className="absolute inset-0 rounded-md pointer-events-none"
                style={{
                  border: '2px solid var(--turing-hotpink)',
                  boxShadow: '0 0 14px rgba(174,0,82,0.55)',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              />
            )}

            {/* ── Wrong-answer crimson flash overlay ── */}
            <AnimatePresence>
              {isWrong && (
                <motion.div
                  key="wrong-flash"
                  className="absolute inset-0 rounded-md pointer-events-none z-10"
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{ background: 'rgba(244,63,94,0.35)', border: '2px solid #F43F5E' }}
                />
              )}
            </AnimatePresence>

            {/* ── Correct-answer emerald flash overlay ── */}
            <AnimatePresence>
              {isCorrect && (
                <motion.div
                  key="correct-flash"
                  className="absolute inset-0 rounded-md pointer-events-none z-10"
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{ background: 'rgba(16,185,129,0.3)', border: '2px solid #10B981' }}
                />
              )}
            </AnimatePresence>

            {/* ── Left Coloured Accent Bar ── */}
            <div
              className="w-1.5 shrink-0 rounded-full my-1.5 ml-1.5"
              style={{ background: team.color }}
            />

            {/* ── Podium Content ── */}
            <div className="flex flex-col justify-center px-3 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="text-[10px] font-black tabular-nums shrink-0 opacity-65"
                  style={{ color: team.color }}
                >
                  #{rank}
                </span>
                <span
                  className="text-xs font-bold uppercase tracking-wider truncate"
                  style={{ color: '#CBD5E1' }}
                >
                  {team.name}
                </span>
              </div>

              {/* Animated rolling score + floating delta */}
              <div className="relative flex items-baseline gap-2 mt-0.5">
                <AnimatedScore value={team.score} isNegative={team.score < 0} />

                <AnimatePresence mode="popLayout">
                  {showDelta && team.lastDelta !== 0 && (
                    <motion.span
                      key={team.lastDeltaTimestamp}
                      initial={{ opacity: 0, y: 10, scale: 0.75 }}
                      animate={{ opacity: 1, y: -4, scale: 1 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.4 }}
                      className="text-xs font-extrabold tabular-nums px-1 py-0.5 rounded absolute -top-5 left-0"
                      style={{
                        fontFamily: 'var(--font-display)',
                        color: (team.lastDelta || 0) > 0 ? '#6EE7B7' : '#FDA4AF',
                        background: (team.lastDelta || 0) > 0 ? 'rgba(6,78,59,0.8)' : 'rgba(136,19,55,0.8)',
                      }}
                    >
                      {(team.lastDelta || 0) > 0 ? `+${team.lastDelta}` : team.lastDelta}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        );
      })}
    </footer>
  );
};
