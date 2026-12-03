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
    <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-host-hairline text-[11px]">
      <span className="font-bold uppercase tracking-wider text-amber-300">
        Unmatched Players:
      </span>
      {unmatched.map((player) => (
        <div
          key={player.socketId}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-host-canvas border border-amber-500/30"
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
            className="bg-host-panel border border-host-hairline rounded px-1.5 py-0.5 text-[11px] text-slate-200 focus:outline-none"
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
