import React from 'react';
import { Upload, Download, RotateCcw, Check, X } from 'lucide-react';

interface Props {
  title: string;
  onTitleChange: (title: string) => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
  onReset: () => void;
  onApply: () => void;
  onClose?: () => void;
}

export const PackEditorHeader: React.FC<Props> = ({
  title,
  onTitleChange,
  onImport,
  onExport,
  onReset,
  onApply,
  onClose,
}) => {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/10"
      style={{ background: 'var(--host-surface-1)' }}
    >
      {/* Title & Pack Name */}
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-black uppercase tracking-wider text-white">
          Pack Editor
        </h2>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Pack Title"
          className="px-4 py-1.5 text-xs font-bold text-slate-100 rounded-full outline-none focus:ring-2 focus:ring-turing-hotpink/60 w-52 sm:w-64"
          style={{ background: 'var(--host-surface-2)' }}
          title="Pack Title"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <label className="px-3.5 py-1.5 rounded-full bg-neutral-btn hover:bg-neutral-btn-hover text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors">
          <Upload className="w-3.5 h-3.5 text-slate-300" />
          <span>Import</span>
          <input type="file" accept=".json" onChange={onImport} className="hidden" />
        </label>

        <button
          onClick={onExport}
          className="px-3.5 py-1.5 rounded-full bg-neutral-btn hover:bg-neutral-btn-hover text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-slate-300" />
          <span>Export</span>
        </button>

        <button
          onClick={onReset}
          className="px-3.5 py-1.5 rounded-full bg-neutral-btn hover:bg-neutral-btn-hover text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
          title="Reset to Turing Sample Pack"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          onClick={onApply}
          className="px-4 py-1.5 rounded-full bg-turing-hotpink hover:bg-turing-hotpink-hover text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Apply to Game</span>
        </button>

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close pack editor"
            className="p-2 rounded-full bg-neutral-btn hover:bg-neutral-btn-hover text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
