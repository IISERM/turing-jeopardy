import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { AnsweredTile } from './AnsweredTile';
import { getRoundCategories } from '../../utils/rounds';

/** Stagger variant for the board fill cascade (2.1) */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.02 } },
};

const tileVariants = {
  hidden: { scale: 1, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

export const BoardGrid: React.FC = () => {
  const {
    pack,
    currentRound,
    revealedCategoryCount,
    answeredClueIds,
    selectClue,
    teams,
  } = useGameStore();

  const [flashingId, setFlashingId] = useState<string | null>(null);

  const categories = getRoundCategories(pack, currentRound);
  const colCount = Math.max(1, categories.length);

  const handleTileClick = (catId: string, clueId: string) => {
    // 120ms accent flash (2.2), then open clue
    setFlashingId(clueId);
    setTimeout(() => {
      setFlashingId(null);
      selectClue(catId, clueId);
    }, 120);
  };

  return (
    <div
      className="flex-1 grid w-full h-full p-3 gap-2.5 select-none min-h-0"
      style={{
        gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
        gridTemplateRows: 'minmax(72px, 1.1fr) repeat(5, minmax(0, 1fr))',
        background: 'var(--color-studio-black)',
        perspective: 1200,
      }}
    >
      {/* ── Row 1: Category Header Tiles ── */}
      {categories.map((cat, idx) => {
        const isRevealed = idx < revealedCategoryCount;
        return (
          <motion.div
            key={cat.id}
            initial={{ rotateX: 90, opacity: 0 }}
            animate={{ rotateX: isRevealed ? 0 : 90, opacity: isRevealed ? 1 : 0.2 }}
            transition={{ duration: 0.45, type: 'spring', bounce: 0.3 }}
            className="flex items-center justify-center p-2 text-center rounded-md overflow-hidden"
            style={{ background: 'var(--color-cat-header)', border: '1px solid var(--color-cat-border)' }}
          >
            {isRevealed ? (
              <h2
                className="font-extrabold uppercase tracking-wider leading-tight text-center text-white"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(0.75rem, 1.2vw, 1.125rem)',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {cat.title}
              </h2>
            ) : (
              <span
                className="text-xs uppercase tracking-widest"
                style={{ fontFamily: 'var(--font-display)', color: '#6E2B4B' }}
              >
                {`CATEGORY ${idx + 1}`}
              </span>
            )}
          </motion.div>
        );
      })}

      {/* ── Rows 2–6: Point Value Tiles (cascade stagger 2.1, layoutId 2.2) ── */}
      <motion.div
        key={currentRound}
        className="contents"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {[0, 1, 2, 3, 4].map((rowIndex) =>
          categories.map((cat) => {
            const clue = cat.clues[rowIndex];
            if (!clue) return (
              <motion.div
                key={`${cat.id}-empty-${rowIndex}`}
                variants={tileVariants}
                className="rounded-md"
                style={{ background: 'var(--color-tile-answered)' }}
              />
            );

            const answeredBy = answeredClueIds[clue.id];
            const isAnswered = !!answeredBy;
            const isFlashing = flashingId === clue.id;

            if (isAnswered) {
              const winner = teams.find((t) => t.id === answeredBy);
              return <AnsweredTile key={clue.id} clueId={clue.id} winner={winner} />;
            }

            return (
              <motion.button
                key={clue.id}
                layoutId={`tile-${clue.id}`}    /* shared layoutId with ClueModal (2.2) */
                variants={tileVariants}
                whileHover={{ scale: 1.03, y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleTileClick(cat.id, clue.id)}
                className="group relative flex flex-col items-center justify-center rounded-md cursor-pointer"
                style={{
                  background: isFlashing ? '#FFFFFF' : 'var(--color-tile-active)',
                  border: isFlashing ? '2px solid #FFFFFF' : '1px solid var(--color-tile-border)',
                  transition: 'background-color 80ms, border-color 80ms',
                }}
                onMouseEnter={(e) => {
                  if (isFlashing) return;
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-tile-hover)';
                  (e.currentTarget as HTMLButtonElement).style.border = '2px solid #FFFFFF';
                }}
                onMouseLeave={(e) => {
                  if (isFlashing) return;
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-tile-active)';
                  (e.currentTarget as HTMLButtonElement).style.border = '1px solid var(--color-tile-border)';
                }}
              >
                <span
                  className="font-black tabular-nums tracking-tight"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2rem, 4vw, 3.5rem)',
                    color: isFlashing ? 'var(--turing-hotpink)' : '#FFFFFF',
                    filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.85))',
                    transition: 'color 80ms',
                  }}
                >
                  {clue.points}
                </span>
              </motion.button>
            );
          })
        )}
      </motion.div>
    </div>
  );
};
