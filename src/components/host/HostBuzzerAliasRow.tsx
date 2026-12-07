import React from 'react';
import type { Team } from '../../types/game';
import type { ConnectedTeam } from '../../hooks/useBuzzer';

interface HostBuzzerAliasRowProps {
  connectedTeams: ConnectedTeam[];
  boardTeams: Team[];
  resolveBoardTeamId: (buzzerName: string | null, boardTeams: Array<{ id: string; name: string }>) => string | null;
  renamePlayer: (socketId: string, newName: string, fallbackBoardTeamId?: string) => void;
}

export const HostBuzzerAliasRow: React.FC<HostBuzzerAliasRowProps> = ({
  connectedTeams,
  boardTeams,
  resolveBoardTeamId,
  renamePlayer,
}) => {
  const unmatched = connectedTeams.filter((ct) => !resolveBoardTeamId(ct.teamName, boardTeams));
  if (unmatched.length === 0) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-2 pt-2 text-[11px] max-h-24 overflow-y-auto pr-1"
      style={{ scrollbarWidth: 'thin' }}
    >
      <span className="font-bold uppercase tracking-wider text-amber-300">
        Unmatched Players:
      </span>
      {unmatched.map((player) => (
        <div
          key={player.socketId}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10"
        >
          <span className="font-semibold text-white truncate max-w-[110px]">{player.teamName}</span>
          <span className="text-slate-500">→</span>
          <select
            aria-label={`Link ${player.teamName} to board team`}
            defaultValue=""
            onChange={(e) => {
              const target = boardTeams.find((t) => t.id === e.target.value);
              if (target) {
                renamePlayer(player.socketId, target.name, target.id);
              }
            }}
            className="rounded-full px-3 py-1 text-[11px] text-slate-200 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/50"
            style={{ background: 'var(--host-surface-2)' }}
          >
            <option value="" disabled>
              Link board team...
            </option>
            {boardTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
};
