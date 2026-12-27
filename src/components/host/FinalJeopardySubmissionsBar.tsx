import React from 'react';
import { Lock, LockOpen, Trash2, AlertTriangle, MessageSquareText, Coins } from 'lucide-react';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';

interface FinalJeopardySubmissionsBarProps {
  buzzer: UseBuzzerResult;
  isWagerPhase: boolean;
  wageredCount: number;
  submittedCount: number;
  totalTeams: number;
  matchedCount: number;
  unmatchedNames: string[];
  onClearWagers: () => void;
  onClearAnswers: () => void;
}

export const FinalJeopardySubmissionsBar: React.FC<FinalJeopardySubmissionsBarProps> = ({
  buzzer,
  isWagerPhase,
  wageredCount,
  submittedCount,
  totalTeams,
  matchedCount,
  unmatchedNames,
  onClearWagers,
  onClearAnswers,
}) => {
  const isOpen = isWagerPhase
    ? buzzer.mode === 'FINAL_WAGER' && buzzer.finalWagerOpen
    : buzzer.mode === 'FINAL_INPUT' && buzzer.finalInputOpen;

  const statusText = !buzzer.isConnected
    ? 'Server Offline'
    : isWagerPhase
      ? isOpen ? 'Wagers Open' : 'Wagers Locked'
      : isOpen ? 'Inputs Open' : 'Inputs Locked';

  const countText = isWagerPhase
    ? `${wageredCount} / ${totalTeams} wagered`
    : `${submittedCount} / ${totalTeams} submitted`;

  const canClear = isWagerPhase
    ? wageredCount > 0 || buzzer.finalWagers.length > 0
    : submittedCount > 0 || buzzer.finalAnswers.length > 0;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 shrink-0"
      style={{
        background: 'var(--host-surface-2)',
        borderRadius: 'var(--radius-card-inner)',
      }}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: isOpen ? 'var(--color-award)' : 'var(--host-text-muted)' }}
        >
          {isWagerPhase ? (
            <Coins className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <MessageSquareText className="w-3.5 h-3.5 shrink-0" />
          )}
          {statusText}
        </span>

        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums text-white"
          style={{ background: 'var(--host-surface-3)' }}
        >
          {countText}
        </span>

        {!isWagerPhase && matchedCount > 0 && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums bg-emerald-500/15 text-award">
            {matchedCount} likely match{matchedCount === 1 ? '' : 'es'}
          </span>
        )}

        {unmatchedNames.length > 0 && (
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-gold max-w-[260px] truncate"
            title={`Unlinked players: ${unmatchedNames.join(', ')}`}
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            Unlinked: {unmatchedNames.join(', ')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={!buzzer.isConnected}
          onClick={() => buzzer.setMode(isWagerPhase ? 'FINAL_WAGER' : 'FINAL_INPUT', !isOpen)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-colors disabled:opacity-40 ${
            isOpen
              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-award'
              : 'text-white/80 hover:text-white'
          }`}
          style={!isOpen ? { background: 'var(--host-surface-3)' } : undefined}
        >
          {isOpen ? <Lock className="w-3 h-3" /> : <LockOpen className="w-3 h-3" />}
          {isWagerPhase ? (isOpen ? 'Lock Wagers' : 'Open Wagers') : isOpen ? 'Lock Inputs' : 'Open Inputs'}
        </button>

        <button
          type="button"
          onClick={isWagerPhase ? onClearWagers : onClearAnswers}
          disabled={!canClear}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white/60 hover:text-deduct hover:bg-rose-500/10 transition-colors disabled:opacity-30"
          title={isWagerPhase ? 'Clear all submitted Final Jeopardy wagers' : 'Clear all submitted Final Jeopardy answers'}
        >
          <Trash2 className="w-3 h-3" />
          Clear
        </button>
      </div>
    </div>
  );
};
