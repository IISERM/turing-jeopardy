import React from 'react';
import { Team } from '../../types/game';
import { Crown, Trash2 } from 'lucide-react';

interface TeamCardProps {
  team: Team;
  hasControl: boolean;
  canRemove: boolean;
  onUpdate: (updates: Partial<Team>) => void;
  onAdjustScore: (delta: number) => void;
  onSetControl: () => void;
  onRemove: () => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({
  team,
  hasControl,
  canRemove,
  onUpdate,
  onAdjustScore,
  onSetControl,
  onRemove,
}) => {
  return (
    <div
      className="flex flex-col rounded-lg overflow-hidden transition-colors duration-200 ease-in-out"
      style={{
        background: 'var(--color-host-canvas)',
        border: hasControl
          ? `2px solid ${team.color}`
          : '1px solid var(--color-host-hairline)',
      }}
    >
      {/* Active board-control gold top bar */}
      {hasControl && (
        <div className="h-0.5 w-full" style={{ background: 'var(--color-gold)' }} />
      )}

      {/* ── Line 1: Color dot + Full editable team name + Score + Crown + Delete ── */}
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-1 min-w-0">
        <input
          type="color"
          value={team.color}
          onChange={(e) => onUpdate({ color: e.target.value })}
          className="w-5 h-5 rounded cursor-pointer shrink-0 border-0 bg-transparent"
          title="Change Team Color"
          aria-label={`Change color for ${team.name}`}
        />

        <input
          type="text"
          value={team.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          aria-label={`Edit name for ${team.name}`}
          className="flex-1 min-w-0 bg-transparent text-sm font-bold font-display border-b border-transparent focus:border-current focus:outline-none"
          style={{ color: team.color }}
        />

        <span
          className="shrink-0 text-base font-black tabular-nums font-display"
          style={{
            color: team.score < 0 ? 'var(--color-deduct)' : '#F1F5F9',
            minWidth: '4rem',
            textAlign: 'right',
          }}
        >
          {team.score.toLocaleString()}
        </span>

        <button
          type="button"
          onClick={onSetControl}
          aria-label={`Give board control to ${team.name}`}
          className="shrink-0 p-1.5 rounded transition-colors duration-200 ease-in-out"
          style={{
            background: hasControl ? 'rgba(255,208,38,0.15)' : 'transparent',
            border: hasControl
              ? '1px solid var(--color-gold)'
              : '1px solid var(--color-host-hairline)',
            color: hasControl ? 'var(--color-gold)' : 'rgba(255, 255, 255, 0.4)',
          }}
          title="Give Board Control"
        >
          <Crown className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label={`Remove team ${team.name}`}
          className="shrink-0 p-1.5 rounded transition-colors duration-200 ease-in-out text-white/40 hover:text-rose-400 disabled:opacity-25"
          title="Remove Team"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ── Line 2: Score adjustment controls ── */}
      <div className="flex items-center gap-1.5 px-3 pb-2.5">
        <button
          type="button"
          onClick={() => onAdjustScore(-100)}
          aria-label={`Deduct 100 points from ${team.name}`}
          className="px-2 py-1 rounded text-xs font-bold transition-colors duration-200 ease-in-out bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 min-h-[30px]"
        >
          −100
        </button>

        <input
          type="number"
          step={100}
          value={team.score}
          aria-label={`Score for ${team.name}`}
          onChange={(e) => onUpdate({ score: Number(e.target.value) || 0 })}
          className="flex-1 min-w-0 px-2 py-1 rounded text-center text-sm font-black font-mono tabular-nums bg-host-panel border border-host-hairline focus:outline-none focus:ring-1 focus:ring-white/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          style={{
            color: team.score < 0 ? 'var(--color-deduct)' : '#F1F5F9',
          }}
        />

        <button
          type="button"
          onClick={() => onAdjustScore(100)}
          aria-label={`Award 100 points to ${team.name}`}
          className="px-2 py-1 rounded text-xs font-bold transition-colors duration-200 ease-in-out bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 min-h-[30px]"
        >
          +100
        </button>
      </div>
    </div>
  );
};
