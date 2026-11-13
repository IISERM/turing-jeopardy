import React, { useState } from 'react';
import { Clue } from '../../types/game';
import { Sparkles, Code, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  clue: Clue;
  clueIdx: number;
  onUpdate: <K extends keyof Clue>(field: K, value: Clue[K]) => void;
}

export const ClueEditorCard: React.FC<Props> = ({ clue, onUpdate }) => {
  const hasExtras = Boolean(clue.codeSnippet || clue.imageUrl || clue.audioUrl);
  const [showExtras, setShowExtras] = useState(hasExtras);

  return (
    <div className="bg-[#0B0F20] border border-[#1E2640] hover:border-[#25389C]/60 rounded-xl p-4 transition-colors">
      {/* Clue Header: Points + Daily Double + Extras Toggle */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#161C33]">
        <div className="flex items-center gap-3">
          {/* Points Badge (matching stage point tile) */}
          <div
            className="px-3 py-1 rounded bg-[#14248A] border border-[#283EC2] text-[#FFD026] font-black text-sm tracking-tight tabular-nums"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {clue.points} PTS
          </div>

          {/* Daily Double Toggle */}
          <button
            type="button"
            onClick={() => onUpdate('isDailyDouble', !clue.isDailyDouble)}
            className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition ${
              clue.isDailyDouble
                ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                : 'bg-[#12162A] text-slate-400 hover:text-slate-200 border border-[#1E2640]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{clue.isDailyDouble ? 'DAILY DOUBLE' : 'Daily Double'}</span>
          </button>
        </div>

        {/* Media / Code Snippet Toggle */}
        <button
          type="button"
          onClick={() => setShowExtras(!showExtras)}
          className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition ${
            hasExtras
              ? 'bg-[#1A2342] text-amber-300 border border-amber-500/40'
              : 'bg-[#12162A] text-slate-400 hover:text-slate-300 border border-[#1E2640]'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Code / Media</span>
          {hasExtras && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
          {showExtras ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Grid: Clue Text & Correct Answer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-3">
        {/* Clue Text */}
        <div className="lg:col-span-7 flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Clue Text (Projector)
          </label>
          <textarea
            rows={2}
            value={clue.clueText}
            onChange={(e) => onUpdate('clueText', e.target.value)}
            placeholder="Enter clue presented to contestants..."
            className="w-full px-3 py-2 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-[#25389C] focus:ring-1 focus:ring-[#FFD026]/40 text-sm text-slate-100 placeholder-slate-600 outline-none resize-y leading-relaxed"
          />
        </div>

        {/* Correct Answer */}
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Correct Answer (Host Only)
          </label>
          <textarea
            rows={2}
            value={clue.answerText}
            onChange={(e) => onUpdate('answerText', e.target.value)}
            placeholder="e.g. What is...?"
            className="w-full px-3 py-2 rounded-lg bg-[#070914] border border-[#1A3326] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 text-sm font-semibold text-emerald-300 placeholder-emerald-900/60 outline-none resize-y leading-relaxed"
          />
        </div>
      </div>

      {/* Optional Extras (Code Snippet & Media URL) */}
      {showExtras && (
        <div className="mt-3 pt-3 border-t border-[#161C33] grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5">
              <Code className="w-3 h-3" /> Code Snippet (Optional)
            </label>
            <textarea
              rows={2}
              value={clue.codeSnippet || ''}
              onChange={(e) => onUpdate('codeSnippet', e.target.value || undefined)}
              placeholder="e.g. print('Hello World')"
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-amber-500/60 font-mono text-xs text-amber-200 placeholder-slate-700 outline-none resize-y"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" /> Image / Audio URL (Optional)
            </label>
            <input
              type="text"
              value={clue.imageUrl || ''}
              onChange={(e) => onUpdate('imageUrl', e.target.value || undefined)}
              placeholder="/packs/media/example.png"
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-[#25389C] font-mono text-xs text-slate-200 placeholder-slate-700 outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
