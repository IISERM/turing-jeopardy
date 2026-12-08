import React from 'react';
import { Lock, QrCode, Radio, RotateCcw, Unlock } from 'lucide-react';
import type { BuzzerRoundState } from '../../hooks/useBuzzer';

interface HostBuzzerControlsProps {
  isConnected: boolean;
  joinLocked: boolean;
  roundState: BuzzerRoundState;
  isQrVisible: boolean;
  onToggleQr: () => void;
  onToggleJoinLock: () => void;
  onOpenBuzzer: () => void;
  onResetBuzzer: () => void;
}

export const HostBuzzerControls: React.FC<HostBuzzerControlsProps> = ({
  isConnected,
  joinLocked,
  roundState,
  isQrVisible,
  onToggleQr,
  onToggleJoinLock,
  onOpenBuzzer,
  onResetBuzzer,
}) => (
  <div className="flex items-center gap-1.5 shrink-0">
    {(isConnected || isQrVisible) && (
      <button
        type="button"
        onClick={onToggleQr}
        title={isQrVisible ? 'Hide Player Join QR on Stage' : 'Show Player Join QR on Stage'}
        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
          isQrVisible
            ? 'bg-turing-hotpink hover:bg-turing-hotpink-hover text-white'
            : 'bg-neutral-btn hover:bg-neutral-btn-hover text-slate-200'
        }`}
      >
        <QrCode className="w-3 h-3" />
        {isQrVisible ? 'Hide QR' : 'Show QR'}
      </button>
    )}
    <button
      type="button"
      onClick={onToggleJoinLock}
      disabled={!isConnected}
      title={joinLocked ? 'Unlock new team joins' : 'Lock joins so no new teams can enter'}
      className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-35 ${
        joinLocked
          ? 'bg-amber-500/20 text-daily-double'
          : 'bg-neutral-btn hover:bg-neutral-btn-hover text-slate-300'
      }`}
    >
      {joinLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
      {joinLocked ? 'Unlock Joins' : 'Lock Joins'}
    </button>
    <button
      type="button"
      onClick={onOpenBuzzer}
      disabled={!isConnected || roundState === 'OPEN'}
      title="Open buzzers (Hotkey B)"
      className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-colors disabled:opacity-35 bg-emerald-500/15 hover:bg-emerald-500/25 text-award"
    >
      <Radio className="w-3 h-3" /> Open
    </button>
    <button
      type="button"
      onClick={onResetBuzzer}
      disabled={!isConnected}
      title="Reset Buzzer Queue (Hotkey R)"
      className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-35 bg-neutral-btn hover:bg-neutral-btn-hover text-slate-200"
    >
      <RotateCcw className="w-3 h-3" /> Reset
    </button>
  </div>
);
