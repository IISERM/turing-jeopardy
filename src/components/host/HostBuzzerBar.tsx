import React, { useState } from 'react';
import { Check, Radio, RotateCcw, Users, X, Zap } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';
import { HostBuzzerAliasRow } from './HostBuzzerAliasRow';

interface HostBuzzerBarProps {
  buzzer: UseBuzzerResult;
}

export const HostBuzzerBar: React.FC<HostBuzzerBarProps> = ({ buzzer }) => {
  const boardTeams = useGameStore((s) => s.teams);
  const {
    isConnected,
    connectionError,
    serverOrigin,
    setServerOrigin,
    roundState,
    buzzedTeam,
    buzzQueue,
    connectedTeams,
    pendingNameChanges,
    openBuzzer,
    resetBuzzer,
    approveNameChange,
    denyNameChange,
    mapTeamAlias,
    resolveBoardTeamId,
  } = buzzer;

  const [editingOrigin, setEditingOrigin] = useState(false);
  const [originDraft, setOriginDraft] = useState(serverOrigin);
  const runnersUp = buzzQueue.slice(1, 3);

  const handleSaveOrigin = (e: React.FormEvent) => {
    e.preventDefault();
    if (originDraft.trim()) {
      setServerOrigin(originDraft);
    }
    setEditingOrigin(false);
  };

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
          <button
            type="button"
            onClick={() => {
              setOriginDraft(serverOrigin);
              setEditingOrigin((v) => !v);
            }}
            title={connectionError ?? `Connected to ${serverOrigin} (click to edit)`}
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-opacity hover:opacity-85 ${
              isConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-award'
                : 'bg-rose-500/10 border-rose-500/30 text-deduct'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-award' : 'bg-deduct'}`} />
            {isConnected ? 'Buzzer Live' : 'Buzzer Offline'}
          </button>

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

      {/* Inline Server URL / Error Info */}
      {(editingOrigin || (!isConnected && connectionError)) && (
        <form onSubmit={handleSaveOrigin} className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-host-hairline text-[11px]">
          <span className="text-slate-400">Server:</span>
          {editingOrigin ? (
            <>
              <input
                type="text"
                value={originDraft}
                onChange={(e) => setOriginDraft(e.target.value)}
                placeholder="http://127.0.0.1:3000 or 3001"
                className="px-2 py-0.5 rounded bg-host-canvas border border-host-hairline text-white font-mono w-52 focus:outline-none focus:border-blue-400"
              />
              <button type="submit" className="px-2 py-0.5 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-bold">
                Connect
              </button>
            </>
          ) : (
            <span className="text-rose-300/80 font-mono truncate max-w-md">{connectionError}</span>
          )}
        </form>
      )}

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

      {/* Unmatched Buzzer Players -> Board Team Mapping */}
      <HostBuzzerAliasRow
        connectedTeams={connectedTeams}
        boardTeams={boardTeams}
        resolveBoardTeamId={resolveBoardTeamId}
        mapTeamAlias={mapTeamAlias}
      />
    </div>
  );
};
