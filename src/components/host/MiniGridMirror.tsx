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
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center">
        <p className="text-sm font-mono text-amber-400 uppercase tracking-wider">
          Final Jeopardy Mode Active — Use Final Controls in Adjudicator Panel
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-cyan-400">
            LIVE BOARD MIRROR (★ = SECRET DAILY DOUBLE)
          </h3>
          <span className="text-xs font-mono text-slate-400">
            ({revealedCategoryCount}/{categories.length} Categories Revealed)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={revealNextCategory}
            disabled={revealedCategoryCount >= categories.length}
            className="px-2.5 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 disabled:opacity-40 border border-indigo-400/40 text-xs font-semibold text-indigo-200 flex items-center gap-1 transition"
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Next Cat
          </button>
          <button
            onClick={revealAllCategories}
            disabled={revealedCategoryCount >= categories.length}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-semibold text-slate-300 transition"
          >
            Reveal All
          </button>
        </div>
      </div>

      {/* Mini Grid */}
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
      >
        {/* Category Headers */}
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className={`p-2 rounded text-center border text-[11px] font-bold uppercase truncate ${
              idx < revealedCategoryCount
                ? 'bg-indigo-950/80 border-cyan-500/40 text-cyan-200'
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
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
                className={`relative flex flex-col items-center justify-center py-2.5 px-1 rounded border text-xs font-mono transition ${
                  isActive
                    ? 'bg-amber-500/30 border-amber-400 text-white ring-2 ring-amber-400'
                    : answeredBy
                    ? 'bg-slate-950/60 border-slate-800/80 text-slate-600'
                    : 'bg-slate-800/70 hover:bg-indigo-950/80 border-slate-700 hover:border-cyan-400 text-amber-300'
                }`}
              >
                {/* Secret Daily Double Badge visible only to Host */}
                {clue.isDailyDouble && (
                  <span
                    className="absolute top-1 right-1 text-amber-400"
                    title="Hidden Daily Double!"
                  >
                    <Sparkles className="w-3.5 h-3.5 fill-amber-400" />
                  </span>
                )}

                <span className="font-bold text-sm">{clue.points}</span>

                {answeredBy && (
                  <span className="text-[10px] flex items-center gap-0.5 mt-0.5 truncate max-w-full px-1">
                    {winner ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" style={{ color: winner.color }} />
                        <span style={{ color: winner.color }}>{winner.name}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-3 h-3" /> Passed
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
