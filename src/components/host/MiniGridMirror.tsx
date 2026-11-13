import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Sparkles, Eye, Check, Minus } from 'lucide-react';

export const MiniGridMirror: React.FC = () => {
  const {
    pack,
    currentRound,
    revealedCategoryCount,
    answeredClueIds,
    activeClue,
    teams,
    selectClue,
    revealNextCategory,
    revealAllCategories,
  } = useGameStore();

  const categories = currentRound === 'round2' ? (pack.round2 || []) : pack.round1;
  const colCount = Math.max(1, categories.length);

  if (currentRound === 'final') {
    return (
      <div
        className="p-4 rounded-lg text-center"
        style={{
          background: 'var(--color-host-panel)',
          border: '1px solid var(--color-host-hairline)',
        }}
      >
        <p
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--color-daily-double)', fontFamily: 'var(--font-display)' }}
        >
          Final Jeopardy — Use Adjudicator Panel Below
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-3"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: '#60A5FA', fontFamily: 'var(--font-display)' }}
          >
            Live Board Mirror
          </h3>
          <span
            className="text-xs"
            style={{ color: '#475569', fontFamily: 'var(--font-display)' }}
          >
            ({revealedCategoryCount}/{categories.length} revealed)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={revealNextCategory}
            disabled={revealedCategoryCount >= categories.length}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-colors disabled:opacity-30"
            style={{
              background: 'var(--color-tile-active)',
              border: '1px solid var(--color-tile-border)',
              color: '#E2E8F0',
              fontFamily: 'var(--font-display)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-tile-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-tile-active)')}
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Next
          </button>
          <button
            onClick={revealAllCategories}
            disabled={revealedCategoryCount >= categories.length}
            className="px-2.5 py-1 rounded text-xs font-bold transition-colors disabled:opacity-30"
            style={{
              background: 'var(--color-neutral-btn)',
              border: '1px solid var(--color-host-hairline)',
              color: '#94A3B8',
              fontFamily: 'var(--font-display)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-neutral-btn)')}
          >
            Reveal All
          </button>
        </div>
      </div>

      {/* Mini Grid */}
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
      >
        {/* Category Headers */}
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-1.5 rounded text-center text-[10px] font-bold uppercase truncate"
            style={{
              background: idx < revealedCategoryCount
                ? 'var(--color-cat-header)'
                : 'var(--color-host-canvas)',
              border: `1px solid ${idx < revealedCategoryCount ? 'var(--color-cat-border)' : 'var(--color-host-hairline)'}`,
              color: idx < revealedCategoryCount ? '#fff' : '#374151',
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
            const isActive = activeClue?.clue.id === clue.id;
            const winner = teams.find((t) => t.id === answeredBy);

            return (
              <button
                key={clue.id}
                onClick={() => selectClue(cat.id, clue.id)}
                title={`Q: ${clue.clueText}\nA: ${clue.answerText}`}
                className="relative flex flex-col items-center justify-center py-2 px-1 rounded text-xs transition"
                style={{
                  background: isActive
                    ? 'rgba(245,158,11,0.2)'
                    : answeredBy
                    ? 'var(--color-tile-answered)'
                    : 'var(--color-tile-active)',
                  border: isActive
                    ? '1px solid var(--color-daily-double)'
                    : answeredBy
                    ? '1px solid rgba(255,255,255,0.05)'
                    : '1px solid var(--color-tile-border)',
                  outline: isActive ? '2px solid var(--color-daily-double)' : 'none',
                  outlineOffset: '1px',
                }}
                onMouseEnter={(e) => {
                  if (!isActive && !answeredBy)
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-tile-hover)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive && !answeredBy)
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-tile-active)';
                }}
              >
                {clue.isDailyDouble && (
                  <span className="absolute top-0.5 right-0.5" title="Daily Double!">
                    <Sparkles className="w-3 h-3" style={{ color: 'var(--color-daily-double)' }} />
                  </span>
                )}

                <span
                  className="font-black text-sm tabular-nums"
                  style={{
                    color: answeredBy ? '#374151' : 'var(--color-gold)',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {clue.points}
                </span>

                {answeredBy && (
                  <span className="text-[9px] flex items-center gap-0.5 mt-0.5 truncate max-w-full px-0.5">
                    {winner ? (
                      <>
                        <Check className="w-2.5 h-2.5 shrink-0" style={{ color: winner.color }} />
                        <span style={{ color: winner.color }}>{winner.name}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-2.5 h-2.5 text-slate-600" /> <span className="text-slate-600">Passed</span>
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
