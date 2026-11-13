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
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#0D101C] border-b border-[#1E2640]">
      {/* Title & Pack Name */}
      <div className="flex items-center gap-3">
        <h2
          className="text-sm font-black uppercase tracking-wider text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          PACK EDITOR
        </h2>
        <div className="h-4 w-px bg-[#1E2640]" />
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Pack Title"
          className="px-2.5 py-1 text-xs font-bold text-slate-200 bg-[#070914] border border-[#1E2640] focus:border-[#FFD026] rounded outline-none w-52 sm:w-64"
          title="Pack Title"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <label className="px-3 py-1.5 rounded-lg bg-[#141829] hover:bg-[#1E243D] border border-[#232B47] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition">
          <Upload className="w-3.5 h-3.5 text-slate-400" />
          <span>Import</span>
          <input type="file" accept=".json" onChange={onImport} className="hidden" />
        </label>

        <button
          onClick={onExport}
          className="px-3 py-1.5 rounded-lg bg-[#141829] hover:bg-[#1E243D] border border-[#232B47] text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
        >
          <Download className="w-3.5 h-3.5 text-slate-400" />
          <span>Export</span>
        </button>

        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded-lg bg-[#141829] hover:bg-[#1E243D] border border-[#232B47] text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition"
          title="Reset to Turing Sample Pack"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          onClick={onApply}
          className="px-3.5 py-1.5 rounded-lg bg-[#FFD026] hover:bg-[#FFE066] text-[#05050A] font-extrabold text-xs uppercase flex items-center gap-1.5 transition shadow-sm"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Apply to Game</span>
        </button>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2640] transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
