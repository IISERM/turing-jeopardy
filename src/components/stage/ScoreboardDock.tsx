import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Team } from '../../types/game';
import { Crown } from 'lucide-react';

export const ScoreboardDock: React.FC = () => {
  const teams = useGameStore((state) => state.teams);
  const boardControlTeamId = useGameStore((state) => state.boardControlTeamId);

  return (
    <footer className="w-full bg-slate-950/95 border-t-2 border-indigo-500/30 px-6 py-3 shadow-[0_-10px_30px_rgba(0,0,0,0.6)] z-20">
      <div className="max-w-[1800px] mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
        {teams.map((team: Team) => {
          const hasControl = team.id === boardControlTeamId;
          const showDelta =
            team.lastDelta !== undefined &&
            team.lastDeltaTimestamp !== undefined &&
            Date.now() - team.lastDeltaTimestamp < 4500;

          return (
            <motion.div
              key={team.id}
              layout
              className={`relative flex flex-col justify-between px-4 py-2.5 rounded-xl border-2 transition-all duration-300 ${
                hasControl
                  ? 'bg-slate-900/95 shadow-[0_0_25px_rgba(6,182,212,0.3)] scale-[1.02]'
                  : 'bg-slate-900/60 border-slate-800/80'
              }`}
              style={{
                borderColor: hasControl ? team.color : undefined,
                boxShadow: hasControl ? `0 0 22px ${team.color}40` : undefined,
              }}
            >
              {hasControl && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 text-slate-950 shadow-md"
                  style={{ backgroundColor: team.color }}
                >
                  <Crown className="w-3 h-3 fill-current" />
                  BOARD CONTROL
                </div>
              )}

              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: team.color }}
                />
                <span className="font-bold text-slate-200 text-sm md:text-base truncate tracking-wide">
                  {team.name}
                </span>
              </div>

              <div className="relative flex items-baseline justify-between mt-1">
                <motion.span
                  key={team.score}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className={`font-mono font-black text-2xl md:text-3xl tracking-tight ${
                    team.score < 0 ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {team.score.toLocaleString()}
                </motion.span>

                <AnimatePresence mode="popLayout">
                  {showDelta && team.lastDelta !== 0 && (
                    <motion.span
                      key={team.lastDeltaTimestamp}
                      initial={{ opacity: 0, y: 12, scale: 0.8 }}
                      animate={{ opacity: 1, y: -4, scale: 1 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.4 }}
                      className={`font-mono font-extrabold text-sm md:text-base px-1.5 py-0.5 rounded ${
                        (team.lastDelta || 0) > 0
                          ? 'text-emerald-300 bg-emerald-950/80 border border-emerald-500/40'
                          : 'text-rose-300 bg-rose-950/80 border border-rose-500/40'
                      }`}
                    >
                      {(team.lastDelta || 0) > 0 ? `+${team.lastDelta}` : team.lastDelta}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </footer>
  );
};