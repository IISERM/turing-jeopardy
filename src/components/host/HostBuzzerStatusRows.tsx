import React from 'react';
import { Check, Lock, X } from 'lucide-react';
import type { Team } from '../../types/game';
import type { NameChangeRequest } from '../../hooks/useBuzzer';

interface HostBuzzerStatusRowsProps {
  pendingNameChanges: NameChangeRequest[];
  lockedOutTeams: Team[];
  approveNameChange: (requestId: string) => void;
  denyNameChange: (requestId: string) => void;
}

export const HostBuzzerStatusRows: React.FC<HostBuzzerStatusRowsProps> = ({
  pendingNameChanges,
  lockedOutTeams,
  approveNameChange,
  denyNameChange,
}) => {
  if (pendingNameChanges.length === 0 && lockedOutTeams.length === 0) return null;

  return (
    <>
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

      {lockedOutTeams.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-host-hairline text-[11px]">
          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-deduct">
            <Lock className="w-3 h-3" />
            Locked Out:
          </span>
          {lockedOutTeams.map((t) => (
            <span
              key={t.id}
              className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-200 font-semibold"
            >
              {t.name}
            </span>
          ))}
        </div>
      )}
    </>
  );
};
