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
    <header
      className="shrink-0 flex items-center justify-between px-4 gap-3"
      style={{
        height: '44px',
        background: 'var(--color-host-panel)',
        borderBottom: '1px solid var(--color-host-hairline)',
      }}
    >
      {/* Left: Pack name + round segmented tabs */}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="text-xs font-bold uppercase tracking-wider truncate max-w-[200px]"
          style={{ color: '#94A3B8', fontFamily: 'var(--font-display)' }}
          title={pack.title}
        >
          {pack.title}
        </span>

        {/* Round Selector — segmented tab strip */}
        <div
          className="flex items-center rounded p-0.5 gap-0.5"
          style={{
            background: 'var(--color-host-canvas)',
            border: '1px solid var(--color-host-hairline)',
          }}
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
                onClick={() => setRound(r)}
                className="px-2.5 py-0.5 rounded text-xs font-bold transition-colors"
                style={{
                  fontFamily: 'var(--font-display)',
                  background: active
                    ? r === 'final'
                      ? 'var(--color-daily-double)'
                      : '#3730A3'
                    : 'transparent',
                  color: active ? (r === 'final' ? '#000' : '#fff') : '#64748B',
                }}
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
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold transition-colors"
          style={{
            background: 'var(--color-neutral-btn)',
            color: '#CBD5E1',
            border: '1px solid var(--color-host-hairline)',
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = 'var(--color-neutral-btn)')
          }
        >
          <FileJson className="w-3.5 h-3.5" style={{ color: 'var(--color-daily-double)' }} />
          Load / Edit Pack
        </button>

        <button
          onClick={onLaunchStage}
          className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-black uppercase tracking-wider transition-colors"
          style={{ background: '#3730A3', color: '#fff', border: '1px solid #4338CA' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#4338CA')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#3730A3')}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Launch Stage
        </button>
      </div>
    </header>
  );
};
