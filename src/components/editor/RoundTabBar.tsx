import React from 'react';
import { PlayableRoundKey, RoundType } from '../../types/game';
import { MAX_ROUNDS, getRoundShortLabel } from '../../utils/rounds';
import { Plus, Trophy, X } from 'lucide-react';

interface Props {
  rounds: PlayableRoundKey[];
  activeRound: RoundType;
  onSelectRound: (round: RoundType) => void;
  onAddRound: () => void;
  onRemoveRound: (round: PlayableRoundKey) => void;
}

export const RoundTabBar: React.FC<Props> = ({
  rounds,
  activeRound,
  onSelectRound,
  onAddRound,
  onRemoveRound,
}) => {
  const canAddRound = rounds.length < MAX_ROUNDS;

  return (
    <div
      className="px-6 py-3.5 flex items-center justify-between gap-4 overflow-x-auto border-b border-white/10 shrink-0"
      style={{ background: 'var(--host-surface-1)' }}
    >
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1.5">
          Rounds
        </span>

        {rounds.map((round) => {
          const isActive = activeRound === round;
          const label = getRoundShortLabel(round);
          const canRemove = round !== 'round1';

          return (
            <div
              key={round}
              className={`rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center ${
                isActive
                  ? 'bg-turing-hotpink text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              style={isActive ? undefined : { background: 'var(--host-surface-2)' }}
            >
              <button
                type="button"
                onClick={() => onSelectRound(round)}
                className={`py-2 text-xs font-bold uppercase tracking-wider ${
                  canRemove ? 'pl-4 pr-2' : 'px-4'
                }`}
              >
                {label}
              </button>

              {canRemove && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveRound(round);
                  }}
                  aria-label={`Remove ${label}`}
                  title={`Remove ${label}`}
                  className={`mr-2 p-0.5 rounded-full transition-colors ${
                    isActive
                      ? 'text-white/80 hover:text-white hover:bg-black/20'
                      : 'text-slate-400 hover:text-rose-300 hover:bg-white/10'
                  }`}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onAddRound}
          disabled={!canAddRound}
          title={canAddRound ? `Add Round (${rounds.length}/${MAX_ROUNDS})` : `Maximum of ${MAX_ROUNDS} rounds reached`}
          className={`ml-1 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center gap-1.5 ${
            canAddRound
              ? 'bg-neutral-btn hover:bg-neutral-btn-hover text-slate-300 hover:text-white border border-white/10'
              : 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed opacity-60'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>
            {canAddRound ? `Add Round (${rounds.length}/${MAX_ROUNDS})` : `Max ${MAX_ROUNDS} Rounds`}
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelectRound('final')}
        className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center gap-1.5 ${
          activeRound === 'final'
            ? 'bg-turing-hotpink text-white'
            : 'text-amber-300 hover:text-amber-200 hover:bg-white/10'
        }`}
        style={activeRound === 'final' ? undefined : { background: 'var(--host-surface-2)' }}
      >
        <Trophy className={`w-3.5 h-3.5 ${activeRound === 'final' ? 'text-white' : 'text-daily-double'}`} />
        <span>Final Jeopardy</span>
      </button>
    </div>
  );
};
