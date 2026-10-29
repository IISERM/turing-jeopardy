import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { CheckCircle2, MinusCircle } from 'lucide-react';

export const BoardGrid: React.FC = () => {
  const {
    pack,
    currentRound,
    revealedCategoryCount,
    answeredClueIds,
    teams,
    selectClue,
  } = useGameStore();

  const categories =
    currentRound === 'round2' ? pack.round2 || [] : pack.round1;
  const colCount = Math.max(1, categories.length);

  return (
    <div
      className="grid flex-1 gap-3 p-4 w-full h-full max-w-[1800px] mx-auto select-none"
      style={{
        gridTemplateColumns: 'repeat(' + colCount + ', minmax(0, 1fr))',
        gridTemplateRows: 'minmax(85px, 1.15fr) repeat(5, minmax(0, 1fr))',
      }}
    >
      {/* Top Row: Category Headers */}
      {categories.map((cat, idx) => {
        const isRevealed = idx < revealedCategoryCount;
        return (
          <motion.div
            key={cat.id}
            initial={{ rotateX: 90, opacity: 0 }}
            animate={{
              rotateX: isRevealed ? 0 : 90,
              opacity: isRevealed ? 1 : 0.25,
            }}
            transition={{ duration: 0.45, type: 'spring', bounce: 0.3 }}
            className="relative flex items-center justify-center p-3 text-center rounded-xl border-2 border-cyan-500/40 bg-gradient-to-b from-slate-900 via-indigo-950/90 to-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.15)] overflow-hidden"
          >
            {isRevealed ? (
              <h2 className="font-extrabold text-cyan-300 tracking-wider uppercase text-lg md:text-xl lg:text-2xl leading-tight drop-shadow-[0_2px_10px_rgba(6,182,212,0.4)]">
                {cat.title}
              </h2>
            ) : (
              <span className="text-xs font-mono uppercase tracking-widest text-slate-600">
                {'TURING // CAT 0' + (idx + 1)}
              </span>
            )}
          </motion.div>
        );
      })}

      {/* 5 Rows of Point Tiles */}
      {[0, 1, 2, 3, 4].map((rowIndex) =>
        categories.map((cat) => {
          const clue = cat.clues[rowIndex];
          if (!clue) {
            return (
              <div
                key={cat.id + '-empty-' + rowIndex}
                className="rounded-xl bg-slate-950/30"
              />
            );
          }

          const answeredBy = answeredClueIds[clue.id];
          const isAnswered = !!answeredBy;
          const winningTeam = teams.find((t) => t.id === answeredBy);

          const tileClass = isAnswered
            ? 'relative flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-300 bg-slate-950/50 border-slate-800/60 cursor-default'
            : 'relative flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-300 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-indigo-950 border-indigo-500/40 hover:border-amber-400/80 shadow-[0_0_20px_rgba(79,70,229,0.2)] hover:shadow-[0_0_30px_rgba(251,191,36,0.35)] cursor-pointer group';

          return (
            <motion.button
              key={clue.id}
              whileHover={!isAnswered ? { scale: 1.025, y: -2 } : {}}
              whileTap={!isAnswered ? { scale: 0.97 } : {}}
              onClick={() => !isAnswered && selectClue(cat.id, clue.id)}
              disabled={isAnswered}
              className={tileClass}
            >
              {!isAnswered ? (
                <span className="font-black font-mono text-3xl md:text-5xl lg:text-6xl text-amber-400 tracking-tight drop-shadow-[0_2px_12px_rgba(251,191,36,0.45)] group-hover:text-amber-300 transition-colors">
                  {clue.points}
                </span>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1 opacity-60">
                  {winningTeam ? (
                    <>
                      <CheckCircle2
                        className="w-6 h-6"
                        style={{ color: winningTeam.color }}
                      />
                      <span
                        className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/90 border"
                        style={{
                          borderColor: winningTeam.color,
                          color: winningTeam.color,
                        }}
                      >
                        {winningTeam.name}
                      </span>
                    </>
                  ) : (
                    <>
                      <MinusCircle className="w-6 h-6 text-slate-600" />
                      <span className="text-[11px] font-mono uppercase tracking-widest text-slate-600">
                        {'PASSED'}
                      </span>
                    </>
                  )}
                </div>
              )}
            </motion.button>
          );
        })
      )}
    </div>
  );
};