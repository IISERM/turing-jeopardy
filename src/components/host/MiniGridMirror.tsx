import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Sparkles, Eye, Check, Minus } from 'lucide-react';

export const MiniGridMirror: React.FC = () => {
  const {
    pack, currentRound, revealedCategoryCount, answeredClueIds,
    activeClue, teams, selectClue, revealNextCategory, revealAllCategories,
  } = useGameStore();

  const categories = currentRound === 'round2' ? (pack.round2 || []) : pack.round1;
  const colCount = Math.max(1, categories.length);

  if (currentRound === 'final') {
    return (
      <div
        className="p-3 rounded-lg text-center"
        style={{ background: 'var(--color-host-panel)', border: '1px solid var(--color-host-hairline)' }}
      >
        <p
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--color-daily-double)', fontFamily: 'var(--font-display)' }}
        >
          Final Jeopardy Active — Adjudication Below
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-2 rounded-lg p-2.5 h-full min-h-0"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-1.5"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <h3
            className="text-xs font-bold uppercase tracking-wider text-blue-400"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Live Board Mirror
          </h3>
          <span
            className="text-xs text-white/40 tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            ({revealedCategoryCount}/{categories.length} revealed)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={revealNextCategory}
            disabled={revealedCategoryCount >= categories.length}
            aria-label="Reveal next category on board"
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-colors font-display disabled:opacity-30 bg-tile-active hover:bg-tile-hover border border-tile-border text-slate-200"
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Next
          </button>
          <button
            type="button"
            onClick={revealAllCategories}
            disabled={revealedCategoryCount >= categories.length}
            aria-label="Reveal all categories on board"
            className="px-2.5 py-1 rounded text-xs font-bold transition-colors font-display disabled:opacity-30 bg-neutral-btn hover:bg-neutral-btn-hover border border-host-hairline text-white/70"
          >
            Reveal All
          </button>
        </div>
      </div>

      {/* Mini Grid */}
      <div
        className="grid gap-1 flex-1 min-h-0"
        style={{
          gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
          gridTemplateRows: 'auto repeat(5, minmax(0, 1fr))',
        }}
      >
        {/* Category Headers */}
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-1 rounded text-center text-[10px] font-bold uppercase truncate flex items-center justify-center font-display"
            style={{
              background: idx < revealedCategoryCount ? 'var(--color-cat-header)' : 'var(--color-host-canvas)',
              border: `1px solid ${idx < revealedCategoryCount ? 'var(--color-cat-border)' : 'var(--color-host-hairline)'}`,
              color: idx < revealedCategoryCount ? '#ffffff' : '#64748B',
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
                className={`relative flex flex-col items-center justify-center py-1 px-1 rounded text-xs transition-colors h-full min-h-0 ${
                  !isActive && !isAnswered ? 'hover:bg-tile-hover' : ''
                }`}
                style={{
                  background: isActive
                    ? 'rgba(245,158,11,0.2)'
                    : isAnswered
                    ? 'var(--color-tile-answered)'
                    : 'var(--color-tile-active)',
                  border: isActive
                    ? '1px solid var(--color-daily-double)'
                    : isAnswered
                    ? '1px solid rgba(255,255,255,0.05)'
                    : '1px solid var(--color-tile-border)',
                  outline: isActive ? '2px solid var(--color-daily-double)' : 'none',
                  outlineOffset: '1px',
                }}
              >
                {clue.isDailyDouble && (
                  <span className="absolute top-0.5 right-0.5" title="Daily Double!">
                    <Sparkles className="w-2.5 h-2.5 text-daily-double" />
                  </span>
                )}

                <span
                  className="font-black text-xs tabular-nums font-display"
                  style={{
                    color: isAnswered ? 'rgba(255, 255, 255, 0.2)' : 'var(--color-gold)',
                  }}
                >
                  {clue.points}
                </span>

                {isAnswered && (
                  <span className="text-[9px] flex items-center gap-0.5 mt-0.5 truncate max-w-full px-0.5">
                    {winner ? (
                      <>
                        <Check className="w-2.5 h-2.5 shrink-0" style={{ color: winner.color }} />
                        <span style={{ color: winner.color }}>{winner.name}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-2.5 h-2.5 text-white/30" />
                        <span className="text-white/30">Passed</span>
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
