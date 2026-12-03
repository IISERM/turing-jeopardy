import React from 'react';

interface HostBuzzerServerFormProps {
  editingOrigin: boolean;
  isConnected: boolean;
  connectionError: string | null;
  originDraft: string;
  onChangeDraft: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const HostBuzzerServerForm: React.FC<HostBuzzerServerFormProps> = ({
  editingOrigin,
  isConnected,
  connectionError,
  originDraft,
  onChangeDraft,
  onSubmit,
}) => {
  if (!editingOrigin && (isConnected || !connectionError)) return null;

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-host-hairline text-[11px]">
      <span className="text-slate-400">Server:</span>
      {editingOrigin ? (
        <>
          <input
            type="text"
            value={originDraft}
            onChange={(e) => onChangeDraft(e.target.value)}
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
  );
};
