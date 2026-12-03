import React from 'react';
import { Check, Radio, RotateCcw, Users, X, Zap } from 'lucide-react';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';

interface HostBuzzerBarProps {
  buzzer: UseBuzzerResult;
}

export const HostBuzzerBar: React.FC<HostBuzzerBarProps> = ({ buzzer }) => {
  const {
    isConnected,
    connectionError,
    roundState,
    buzzedTeam,
    buzzQueue,
    connectedTeams,
    pendingNameChanges,
    openBuzzer,
    resetBuzzer,
    approveNameChange,
    denyNameChange,
  } = buzzer;

  const runnersUp = buzzQueue.slice(1, 3);

  return (
    <div
      className="flex flex-col gap-2 px-3 py-2 rounded-lg"
      style={{
        background: buzzedTeam ? 'rgba(255,208,38,0.08)' : 'var(--color-host-panel)',
        border: `1px solid ${buzzedTeam ? 'rgba(255,208,38,0.45)' : 'var(--color-host-hairline)'}`,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Connection + Connected Teams + State */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            title={connectionError ?? (isConnected ? 'Connected to buzzer server' : 'Disconnected')}
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
              isConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-award'
                : 'bg-rose-500/10 border-rose-500/30 text-deduct'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-award' : 'bg-deduct'}`} />
            {isConnected ? 'Buzzer Live' : 'Buzzer Offline'}
          </span>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-host-canvas border border-host-hairline text-slate-300">
            <Users className="w-3 h-3 text-slate-400" />
            {connectedTeams.length} {connectedTeams.length === 1 ? 'Team' : 'Teams'}
          </span>

          {buzzedTeam ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-black bg-gold text-black">
                <Zap className="w-3 h-3 fill-current" />
                1ST: {buzzedTeam}
              </span>
              {runnersUp.map((entry) => (
                <span
                  key={`${entry.rank}-${entry.teamName}`}
                  className="text-xs font-semibold text-slate-300 truncate max-w-[120px]"
                >
                  #{entry.rank} {entry.teamName}
                </span>
              ))}
            </div>
          ) : (
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                roundState === 'OPEN'
                  ? 'bg-emerald-500/15 text-award'
                  : 'text-slate-400'
              }`}
            >
              {roundState === 'OPEN' ? 'Armed' : roundState === 'CLOSED' ? 'Closed' : 'Idle'}
            </span>
          )}
        </div>

        {/* Right: Manual Arm / Reset Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={openBuzzer}
            disabled={!isConnected || roundState === 'OPEN'}
            title="Arm / Open Buzzer (Hotkey B)"
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-colors disabled:opacity-35 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-award"
          >
            <Radio className="w-3 h-3" /> Arm
          </button>
          <button
            type="button"
            onClick={resetBuzzer}
            disabled={!isConnected}
            title="Reset Buzzer Queue (Hotkey R)"
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-colors disabled:opacity-35 bg-neutral-btn hover:bg-neutral-btn-hover border border-host-hairline text-slate-200"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* Pending Name Change Approvals */}
      {pendingNameChanges.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-host-hairline">
          <span className="text-[11px] font-bold uppercase tracking-wider text-daily-double">
            Rename Requests:
          </span>
          {pendingNameChanges.map((req) => (
            <div
              key={req.requestId}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs bg-host-canvas border border-amber-500/30"
            >
              <span className="text-slate-400 truncate max-w-[100px]">{req.oldName}</span>
              <span className="text-slate-500">→</span>
              <span className="font-bold text-white truncate max-w-[100px]">{req.newName}</span>
              <button
                type="button"
                onClick={() => approveNameChange(req.requestId)}
                aria-label={`Approve rename ${req.oldName} to ${req.newName}`}
                className="p-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-award"
                title="Approve"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => denyNameChange(req.requestId)}
                aria-label={`Deny rename ${req.oldName} to ${req.newName}`}
                className="p-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 text-deduct"
                title="Deny"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
