import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Volume2, Timer, CheckCircle2 } from 'lucide-react';
import { DailyDoubleBanner } from './DailyDoubleBanner';
import { StageBuzzerBanner } from './StageBuzzerBanner';
import { getSortedTeamsWithRank } from '../../utils/teams';
import type { BuzzEntry, BuzzerRoundState } from '../../hooks/useBuzzer';

interface ClueModalProps {
  buzzedTeam: string | null;
  buzzQueue: BuzzEntry[];
  roundState: BuzzerRoundState;
}

export const ClueModal: React.FC<ClueModalProps> = ({
  buzzedTeam,
  buzzQueue,
  roundState,
}) => {
  const { activeClue, teams, boardControlTeamId } = useGameStore();
  if (!activeClue) return null;

  const {
    categoryTitle, clue, phase, wager,
    answeringTeamId, timerSeconds, timerMax, timerRunning,
  } = activeClue;

  const controlTeam  = teams.find((t) => t.id === boardControlTeamId);
  const winningEntry = answeringTeamId
    ? getSortedTeamsWithRank(teams).find((r) => r.team.id === answeringTeamId)
    : undefined;
  const winningTeam  = winningEntry?.team;
  const displayPoints = wager !== null ? wager : clue.points;
  const timerPct     = timerMax > 0 ? (timerSeconds / timerMax) * 100 : 0;
  const timerBarColor =
    timerSeconds <= 3 && timerRunning ? '#EF4444' :
    timerSeconds <= 8                 ? '#F97316' :
                                        'var(--color-gold)';

  return (
    <AnimatePresence>
      <motion.div
        key={clue.id}
        /*
         * layoutId matches the tile button in BoardGrid (2.2) for normal clues.
         * Omitted for Daily Double so the modal doesn't squish/stretch from the tile's aspect ratio.
         */
        layoutId={clue.isDailyDouble ? undefined : `tile-${clue.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={
          clue.isDailyDouble
            ? { duration: 0.16, ease: 'easeOut' }
            : { type: 'spring', stiffness: 260, damping: 25 }
        }
        className="fixed inset-0 z-40 flex flex-col justify-between select-none"
        style={{
          background: 'var(--color-clue-modal)',
          outline: '6px solid var(--color-studio-black)',
          outlineOffset: '-6px',
          fontFamily: 'var(--font-clue)',
        }}
      >
        {/* ── Countdown depletion bar (2.5) — pinned to top edge ── */}
        {phase === 'CLUE_OPEN' && (
          <div className="absolute top-0 left-0 right-0 h-2 z-50" style={{ background: 'rgba(0,0,0,0.4)' }}>
            <motion.div
              className="h-full"
              style={{ width: timerPct + '%', background: timerBarColor, transition: 'background-color 0.5s ease' }}
            />
          </div>
        )}

        {/* ── Header: Category + timer + points ── */}
        <div
          className="shrink-0 flex items-center justify-between px-10 pt-8 pb-5 gap-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="px-3 py-1 rounded font-extrabold uppercase tracking-widest text-sm"
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', fontFamily: 'var(--font-display)' }}
            >
              {categoryTitle}
            </span>
            {clue.isDailyDouble && (
              <span
                className="px-3 py-1 rounded font-black uppercase tracking-widest text-sm flex items-center gap-2"
                style={{ background: 'rgba(245,158,11,0.2)', color: 'var(--color-daily-double)', border: '1px solid var(--color-daily-double)', fontFamily: 'var(--font-display)' }}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: 'var(--color-daily-double)' }} />
                DAILY DOUBLE
              </span>
            )}
          </div>
          <div className="flex items-center gap-6 shrink-0">
            {phase !== 'DAILY_DOUBLE_WAGER' && (
              <div
                className="flex items-center gap-2 font-bold text-xl"
                style={{ fontFamily: 'var(--font-display)', color: timerSeconds <= 3 && timerRunning ? '#EF4444' : '#CBD5E1' }}
              >
                <Timer className={`w-5 h-5 ${timerRunning ? 'animate-pulse' : 'opacity-40'}`} />
                {timerSeconds}s
              </div>
            )}
            <span
              className="font-black text-4xl tabular-nums"
              style={{ fontFamily: 'var(--font-display)', color: '#FFFFFF', filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.85))' }}
            >
              {wager !== null ? `WAGER: ${wager}` : `${displayPoints}`}
            </span>
          </div>
        </div>

        {/* ── Center: DD Banner or Clue Text ── */}
        <div className="flex-1 flex flex-col items-center justify-center px-12 py-8 text-center min-h-0">
          {phase === 'DAILY_DOUBLE_WAGER' ? (
            <DailyDoubleBanner controlTeam={controlTeam} />
          ) : (
            <div className="w-full flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto">
              <p
                className="font-bold text-white text-center leading-[1.25]"
                style={{ fontFamily: 'var(--font-clue)', fontSize: 'clamp(2rem, 3.8vw, 3.5rem)', maxWidth: '42ch' }}
              >
                {clue.clueText}
              </p>
              {clue.codeSnippet && (
                <pre
                  className="w-full max-w-4xl text-left rounded-xl p-6 overflow-x-auto text-2xl font-mono"
                  style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.12)', color: '#6EE7B7' }}
                >
                  <code>{clue.codeSnippet}</code>
                </pre>
              )}
              {clue.imageUrl && (
                <img src={clue.imageUrl} alt="Clue visual" className="max-h-[340px] rounded-xl object-contain" style={{ border: '2px solid rgba(255,255,255,0.15)' }} />
              )}
              {clue.audioUrl && (
                <div className="flex items-center gap-3 px-6 py-3 rounded-full" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <Volume2 className="w-6 h-6 animate-pulse" style={{ color: '#FFFFFF' }} />
                  <audio controls autoPlay src={clue.audioUrl} className="h-10" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Bottom: Buzzer Banner + Answer Reveal Banner ── */}
        <div className="shrink-0 min-h-[96px] flex flex-col items-center justify-center gap-3 px-10 pb-8">
          {phase !== 'ANSWER_REVEALED' && (
            <StageBuzzerBanner
              buzzedTeam={buzzedTeam}
              buzzQueue={buzzQueue}
              roundState={roundState}
            />
          )}
          {phase === 'ANSWER_REVEALED' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-4 px-8 py-5 rounded-xl"
              style={{ background: 'rgba(4,47,30,0.85)', border: '2px solid var(--color-award)', boxShadow: '0 0 40px rgba(16,185,129,0.25)' }}
            >
              <div className="text-center md:text-left">
                <span className="text-xs uppercase tracking-widest block" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-award)' }}>
                  ANSWER
                </span>
                <p className="text-3xl font-black text-white tracking-wide mt-1" style={{ fontFamily: 'var(--font-display)' }}>
                  {clue.answerText}
                </p>
              </div>
              {winningTeam && winningEntry && (
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-black text-sm shrink-0"
                  style={{ backgroundColor: winningTeam.color, color: '#000', fontFamily: 'var(--font-display)' }}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{`+${displayPoints}  ${winningTeam.name}`}</span>
                  <span className="px-1.5 py-0.5 rounded bg-black/20 text-xs tabular-nums">
                    {`#${winningEntry.rank} · ${winningTeam.score.toLocaleString()}`}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
