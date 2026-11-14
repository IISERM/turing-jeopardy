import React from 'react';
import { QuestionPack, RoundType } from '../../types/game';
import { ExternalLink, FileJson } from 'lucide-react';

interface HostHeaderProps {
  pack: QuestionPack;
  currentRound: RoundType;
  setRound: (round: RoundType) => void;
  onOpenEditor: () => void;
  onLaunchStage: () => void;
}

export const HostHeader: React.FC<HostHeaderProps> = ({
  pack,
  currentRound,
  setRound,
  onOpenEditor,
  onLaunchStage,
}) => {
  return (
    <header className="shrink-0 flex items-center justify-between px-4 gap-3 h-11 bg-host-panel border-b border-host-hairline font-display">
      {/* Left: Pack name + round segmented tabs */}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="text-xs font-bold uppercase tracking-wider truncate max-w-[200px] text-slate-400"
          title={pack.title}
        >
          {pack.title}
        </span>

        {/* Round Selector — segmented tab strip */}
        <div
          role="tablist"
          aria-label="Game Rounds"
          className="flex items-center rounded p-0.5 gap-0.5 bg-host-canvas border border-host-hairline"
        >
          {(['round1', 'round2', 'final'] as const).map((r) => {
            const labels: Record<string, string> = {
              round1: 'Round 1',
              round2: 'Round 2',
              final: 'Final',
            };
            if (r === 'round2' && (!pack.round2 || pack.round2.length === 0)) return null;
            const active = currentRound === r;
            return (
              <button
                key={r}
                role="tab"
                aria-selected={active}
                onClick={() => setRound(r)}
                className={`px-3 py-1 rounded text-xs font-bold transition-colors min-h-[28px] ${
                  active
                    ? r === 'final'
                      ? 'bg-daily-double text-black'
                      : 'bg-indigo-700 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {labels[r]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Load/Edit Pack + Launch Stage */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenEditor}
          aria-label="Load or Edit Question Pack"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold transition-colors bg-neutral-btn hover:bg-neutral-btn-hover text-slate-300 border border-host-hairline"
        >
          <FileJson className="w-3.5 h-3.5 text-daily-double" />
          Load / Edit Pack
        </button>

        <button
          onClick={onLaunchStage}
          aria-label="Launch Stage Projector Window"
          className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-black uppercase tracking-wider transition-colors bg-indigo-700 hover:bg-indigo-600 text-white border border-indigo-600"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Launch Stage
        </button>
      </div>
    </header>
  );
};
