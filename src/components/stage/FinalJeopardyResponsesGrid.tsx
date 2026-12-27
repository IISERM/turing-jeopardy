import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';

/** Solid-Stage grid of submitted Final Jeopardy answers (rendered only during REVEAL). */
export const FinalJeopardyResponsesGrid: React.FC = () => {
  const teams = useGameStore((state) => state.teams);
  const answeredTeams = teams.filter((t) => (t.finalAnswer ?? '').trim().length > 0);

  if (answeredTeams.length === 0) return null;

  return (
    <motion.div
      key="fj-stage-responses"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="mt-5 w-full max-w-5xl max-h-[30vh] overflow-y-auto flex flex-wrap justify-center gap-3 pr-1"
    >
      {answeredTeams.map((team) => (
        <div
          key={team.id}
          className="w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] rounded-xl px-4 py-3 text-left flex flex-col gap-1"
          style={{
            background: 'var(--color-cat-header)',
            border: '2px solid var(--color-cat-border)',
            borderBottomWidth: '5px',
            borderBottomColor: 'var(--color-clue-modal)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-sm font-black uppercase tracking-wide text-white truncate">
              {team.name}
            </span>
            <span
              className="text-xs font-extrabold tabular-nums shrink-0"
              style={{ color: 'var(--color-gold)' }}
            >
              {(team.finalWager ?? 0).toLocaleString()}
            </span>
          </div>
          <p className="text-base md:text-lg font-bold text-white leading-snug break-words">
            {team.finalAnswer}
          </p>
        </div>
      ))}
    </motion.div>
  );
};
