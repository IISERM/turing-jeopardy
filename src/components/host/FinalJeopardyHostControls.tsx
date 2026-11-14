import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Trophy } from 'lucide-react';

export const FinalJeopardyHostControls: React.FC = () => {
  const {
    pack,
    teams,
    finalPhase,
    setFinalPhase,
    updateTeam,
    adjustScore,
  } = useGameStore();

  const fj = pack.finalJeopardy;

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-3"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* ── Top Bar: Title & Phase Selectors ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2.5"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div
          className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider"
          style={{ color: 'var(--color-daily-double)', fontFamily: 'var(--font-display)' }}
        >
          <Trophy className="w-3.5 h-3.5" /> Final Jeopardy Controls
        </div>

        <div
          role="tablist"
          aria-label="Final Jeopardy Phases"
          className="flex items-center rounded p-0.5 gap-0.5 bg-host-canvas border border-host-hairline"
        >
          {(['CATEGORY', 'WAGER', 'CLUE_THINK', 'REVEAL'] as const).map((ph) => {
            const active = finalPhase === ph;
            return (
              <button
                key={ph}
                role="tab"
                aria-selected={active}
                onClick={() => setFinalPhase(ph)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors duration-200 min-h-[26px] ${
                  active ? 'bg-indigo-700 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {ph}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Final Clue & Secret Answer Split ── */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-3 p-2.5 rounded-lg"
        style={{
          background: 'var(--color-host-canvas)',
          border: '1px solid var(--color-host-hairline)',
        }}
      >
        <div>
          <span
            className="text-[10px] uppercase font-bold tracking-wider block mb-0.5"
            style={{ color: 'rgba(255, 255, 255, 0.4)' }}
          >
            Final Clue
          </span>
          <p
            className="text-xs font-semibold leading-relaxed"
            style={{ color: 'rgba(255, 255, 255, 0.9)', fontFamily: 'var(--font-clue)' }}
          >
            {fj.clueText}
          </p>
        </div>

        <div
          className="border-l pl-3"
          style={{ borderColor: 'var(--color-host-hairline)' }}
        >
          <span
            className="text-[10px] uppercase font-bold tracking-wider block mb-0.5"
            style={{ color: 'var(--color-award)' }}
          >
            Secret Answer
          </span>
          <p
            className="text-sm font-black leading-relaxed"
            style={{ color: 'var(--color-award)', fontFamily: 'var(--font-clue)' }}
          >
            {fj.answerText}
          </p>
        </div>
      </div>

      {/* ── Teams Final Wager & Adjudication Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {teams.map((t) => {
          const wager = t.finalWager ?? 0;
          return (
            <div
              key={t.id}
              className="p-2 rounded-lg flex flex-col gap-2 transition-colors duration-200"
              style={{
                background: 'var(--color-host-canvas)',
                border: '1px solid var(--color-host-hairline)',
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="font-bold text-xs truncate"
                  style={{ color: t.color, fontFamily: 'var(--font-display)' }}
                >
                  {t.name}
                </span>
                <span
                  className="text-xs tabular-nums"
                  style={{ color: 'rgba(255, 255, 255, 0.5)', fontFamily: 'var(--font-mono)' }}
                >
                  {t.score.toLocaleString()} pts
                </span>
              </div>

              {/* Uniform-sized Wager Input and Square Award/Deduct Buttons */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <input
                  type="number"
                  min={0}
                  value={wager}
                  aria-label={`Final wager for ${t.name}`}
                  onChange={(e) =>
                    updateTeam(t.id, { finalWager: Math.max(0, Number(e.target.value)) })
                  }
                  placeholder="Wager"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded text-xs font-mono bg-host-panel border border-host-hairline text-gold focus:outline-none focus:ring-1 focus:ring-amber-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => adjustScore(t.id, wager)}
                  aria-label={`Award final wager of ${wager} to ${t.name}`}
                  className="w-8 h-8 shrink-0 flex items-center justify-center rounded text-sm font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-award border border-emerald-500/30 transition-colors duration-200 ease-in-out"
                  title="Award Final Wager (+)"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => adjustScore(t.id, -wager)}
                  aria-label={`Deduct final wager of ${wager} from ${t.name}`}
                  className="w-8 h-8 shrink-0 flex items-center justify-center rounded text-sm font-bold bg-rose-500/15 hover:bg-rose-500/25 text-deduct border border-rose-500/30 transition-colors duration-200 ease-in-out"
                  title="Deduct Final Wager (-)"
                >
                  −
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
