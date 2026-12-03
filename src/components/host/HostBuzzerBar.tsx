import React, { useState } from 'react';
import { Lock, Radio, RotateCcw, Unlock, Users, Zap } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import type { UseBuzzerResult } from '../../hooks/useBuzzer';
import { HostBuzzerAliasRow } from './HostBuzzerAliasRow';
import { HostBuzzerServerForm } from './HostBuzzerServerForm';
import { HostBuzzerStatusRows } from './HostBuzzerStatusRows';

interface HostBuzzerBarProps {
  buzzer: UseBuzzerResult;
}

export const HostBuzzerBar: React.FC<HostBuzzerBarProps> = ({ buzzer }) => {
  const boardTeams = useGameStore((s) => s.teams);
  const activeClue = useGameStore((s) => s.activeClue);
  const {
    isConnected, connectionError, serverOrigin, setServerOrigin,
    roundState, joinLocked, buzzedTeam, buzzQueue,
    connectedTeams, registeredPlayers, pendingNameChanges,
    openBuzzer, resetBuzzer, setJoinLocked, removePlayer,
    approveNameChange, denyNameChange, renamePlayer, resolveBoardTeamId,
  } = buzzer;

  const lockedOutTeams = activeClue
    ? boardTeams.filter((t) => activeClue.deductedTeamIds.includes(t.id))
    : [];

  const [editingOrigin, setEditingOrigin] = useState(false);
  const [showRoster, setShowRoster] = useState(false);
  const [originDraft, setOriginDraft] = useState(serverOrigin);
  const firstBuzz = buzzQueue[0];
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

          <button
            type="button"
            onClick={() => setShowRoster((v) => !v)}
            title="Click to manage connected devices / kick slots"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-host-canvas border border-host-hairline text-slate-300 hover:border-slate-500 transition-colors"
          >
            <Users className="w-3 h-3 text-slate-400" />
            {connectedTeams.length} {connectedTeams.length === 1 ? 'Team' : 'Teams'}
          </button>

          {joinLocked && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 border border-amber-500/40 text-daily-double">
              <Lock className="w-3 h-3" />
              Joins Locked
            </span>
          )}

          {buzzedTeam ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-black bg-gold text-black">
                <Zap className="w-3 h-3 fill-current" />
                1ST: {buzzedTeam}
              </span>
              {firstBuzz?.reactionMs !== undefined && firstBuzz.reactionMs !== null && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    firstBuzz.suspicious
                      ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold'
                      : 'text-slate-400'
                  }`}
                  title={firstBuzz.suspicious ? 'Unusually fast reaction (<80ms)' : 'Reaction time'}
                >
                  {firstBuzz.suspicious ? `BOT? ${firstBuzz.reactionMs}ms` : `${firstBuzz.reactionMs}ms`}
                </span>
              )}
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

        {/* Right: Lock Joins + Manual Arm / Reset Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setJoinLocked(!joinLocked)}
            disabled={!isConnected}
            title={joinLocked ? 'Unlock new team joins' : 'Lock joins so no new teams can enter'}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors disabled:opacity-35 border ${
              joinLocked
                ? 'bg-amber-500/15 border-amber-500/40 text-daily-double'
                : 'bg-neutral-btn hover:bg-neutral-btn-hover border-host-hairline text-slate-300'
            }`}
          >
            {joinLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            {joinLocked ? 'Locked' : 'Lock Joins'}
          </button>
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
      <HostBuzzerServerForm
        editingOrigin={editingOrigin}
        isConnected={isConnected}
        connectionError={connectionError}
        originDraft={originDraft}
        onChangeDraft={setOriginDraft}
        onSubmit={handleSaveOrigin}
      />

      {/* Pending Name Change Approvals, Locked-Out Teams & Device Roster */}
      <HostBuzzerStatusRows
        pendingNameChanges={pendingNameChanges}
        lockedOutTeams={lockedOutTeams}
        registeredPlayers={registeredPlayers}
        showRoster={showRoster}
        approveNameChange={approveNameChange}
        denyNameChange={denyNameChange}
        removePlayer={removePlayer}
      />

      {/* Unmatched Buzzer Players -> Board Team Mapping */}
      <HostBuzzerAliasRow
        connectedTeams={connectedTeams}
        boardTeams={boardTeams}
        resolveBoardTeamId={resolveBoardTeamId}
        renamePlayer={renamePlayer}
      />
    </div>
  );
};
