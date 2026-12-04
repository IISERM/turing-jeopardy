import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Sparkles, Eye, Check, Minus } from 'lucide-react';
import { getRoundCategories } from '../../utils/rounds';

export const MiniGridMirror: React.FC = () => {
  const {
    pack, currentRound, revealedCategoryCount, answeredClueIds,
    activeClue, teams, selectClue, revealNextCategory, revealAllCategories,
  } = useGameStore();

  const categories = getRoundCategories(pack, currentRound);
  const colCount = Math.max(1, categories.length);

  if (currentRound === 'final') {
    return (
      <div
        className="text-center"
        style={{
          background: 'var(--host-surface-1)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--host-card-padding)',
        }}
      >
        <p
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--color-daily-double)' }}
        >
          Final Jeopardy Active — Adjudication Below
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-3 h-full min-h-0"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Live Board Mirror
          </h3>
          <span
            className="text-xs font-medium tabular-nums"
            style={{ color: 'var(--host-text-subtle)' }}
          >
            ({revealedCategoryCount}/{categories.length} revealed)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={revealNextCategory}
            disabled={revealedCategoryCount >= categories.length}
            aria-label="Reveal next category on board"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors disabled:opacity-35 bg-turing-hotpink hover:bg-turing-hotpink-hover text-white"
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Next
          </button>
          <button
            type="button"
            onClick={revealAllCategories}
            disabled={revealedCategoryCount >= categories.length}
            aria-label="Reveal all categories on board"
            className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors disabled:opacity-35 bg-neutral-btn hover:bg-neutral-btn-hover text-white/80"
          >
            Reveal All
          </button>
        </div>
      </div>

      {/* Mini Grid */}
      <div
        className="grid gap-1.5 flex-1 min-h-0"
        style={{
          gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
          gridTemplateRows: 'auto repeat(5, minmax(0, 1fr))',
        }}
      >
        {/* Category Headers */}
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="px-2 py-1.5 text-center text-[11px] font-extrabold uppercase tracking-wide truncate flex items-center justify-center"
            style={{
              borderRadius: 'var(--radius-card-inner)',
              background: idx < revealedCategoryCount ? 'var(--color-cat-header)' : 'var(--host-surface-2)',
              color: idx < revealedCategoryCount ? '#FFFFFF' : 'var(--host-text-subtle)',
            }}
            title={`${cat.title}${cat.commentary ? ` — ${cat.commentary}` : ''}`}
          >
            {cat.title}
          </div>
        ))}

        {/* 5 Clue Rows */}
        {[0, 1, 2, 3, 4].map((rowIdx) =>
          categories.map((cat) => {
            const clue = cat.clues[rowIdx];
            if (!clue) return <div key={`${cat.id}-${rowIdx}`} />;

            const answeredBy = answeredClueIds[clue.id];
            const isAnswered = !!answeredBy;
            const isPassed = answeredBy === 'PASSED';
            const isActive = activeClue?.clue.id === clue.id;
            const winner = isAnswered && !isPassed ? teams.find((t) => t.id === answeredBy) : undefined;

            return (
              <button
                key={clue.id}
                type="button"
                onClick={() => selectClue(cat.id, clue.id)}
                aria-label={`${cat.title} for ${clue.points} points`}
                title={`Q: ${clue.clueText}\nA: ${clue.answerText}`}
                className={`relative flex flex-col items-center justify-center py-1 px-1.5 transition-colors h-full min-h-0 ${
                  !isActive && !isAnswered ? 'hover:bg-tile-hover' : ''
                }`}
                style={{
                  borderRadius: 'var(--radius-card-inner)',
                  background: isActive
                    ? 'rgba(245,158,11,0.22)'
                    : isAnswered
                    ? 'var(--color-tile-answered)'
                    : 'var(--color-tile-active)',
                  boxShadow: isActive ? 'inset 0 0 0 2px var(--color-daily-double)' : 'none',
                }}
              >
                {clue.isDailyDouble && (
                  <span className="absolute top-1 right-1" title="Daily Double!">
                    <Sparkles className="w-2.5 h-2.5 text-daily-double" />
                  </span>
                )}

                <span
                  className="font-extrabold text-sm lg:text-base leading-none tabular-nums tracking-tight"
                  style={{
                    color: isAnswered ? 'rgba(255, 255, 255, 0.25)' : 'var(--color-gold)',
                  }}
                >
                  {clue.points}
                </span>

                {isAnswered && (
                  <span className="text-[10px] font-semibold flex items-center gap-0.5 mt-0.5 truncate max-w-full px-1">
                    {winner ? (
                      <>
                        <Check className="w-2.5 h-2.5 shrink-0" style={{ color: winner.color }} />
                        <span style={{ color: winner.color }}>{winner.name}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-2.5 h-2.5 text-white/30" />
                        <span className="text-white/35">Passed</span>
                      </>
                    )}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
