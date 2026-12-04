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
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2 pt-2 text-[11px]">
      <span className="text-slate-400">Server:</span>
      {editingOrigin ? (
        <>
          <input
            type="text"
            value={originDraft}
            onChange={(e) => onChangeDraft(e.target.value)}
            placeholder="http://127.0.0.1:3000 or 3001"
            className="px-3.5 py-1.5 rounded-full text-white w-56 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
          <button type="submit" className="px-3.5 py-1.5 rounded-full bg-turing-hotpink hover:bg-turing-hotpink-hover text-white font-bold">
            Connect
          </button>
        </>
      ) : (
        <span className="text-rose-300/80 truncate max-w-md">{connectionError}</span>
      )}
    </form>
  );
};
