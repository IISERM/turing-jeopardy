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
    <div
      className="transition-colors"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* Clue Header: Points + Daily Double + Extras Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2.5">
          {/* Points Badge */}
          <div
            className="px-3.5 py-1 rounded-full font-extrabold text-sm tracking-tight tabular-nums"
            style={{
              background: 'var(--color-tile-active)',
              color: 'var(--color-gold)',
            }}
          >
            {clue.points} PTS
          </div>

          {/* Daily Double Toggle */}
          <button
            type="button"
            onClick={() => onUpdate('isDailyDouble', !clue.isDailyDouble)}
            className={`px-3.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors ${
              clue.isDailyDouble
                ? 'bg-amber-400 text-slate-950 font-black'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            style={clue.isDailyDouble ? undefined : { background: 'var(--host-surface-2)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{clue.isDailyDouble ? 'DAILY DOUBLE' : 'Daily Double'}</span>
          </button>
        </div>

        {/* Media / Code Snippet Toggle */}
        <button
          type="button"
          onClick={() => setShowExtras(!showExtras)}
          className={`px-3.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
            hasExtras
              ? 'bg-amber-500/15 text-amber-300'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          style={hasExtras ? undefined : { background: 'var(--host-surface-2)' }}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Code / Media</span>
          {hasExtras && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
          {showExtras ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Grid: Clue Text & Correct Answer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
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
            className="w-full px-4 py-2.5 rounded-2xl focus:ring-2 focus:ring-turing-hotpink/60 text-sm text-slate-100 placeholder-white/30 outline-none resize-y leading-relaxed"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>

        {/* Correct Answer */}
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-award">
            Correct Answer (Host Only)
          </label>
          <textarea
            rows={2}
            value={clue.answerText}
            onChange={(e) => onUpdate('answerText', e.target.value)}
            placeholder="e.g. What is...?"
            className="w-full px-4 py-2.5 rounded-2xl bg-emerald-500/10 focus:ring-2 focus:ring-emerald-500/50 text-sm font-semibold text-emerald-300 placeholder-emerald-300/30 outline-none resize-y leading-relaxed"
          />
        </div>
      </div>

      {/* Optional Extras (Code Snippet & Media URL) */}
      {showExtras && (
        <div className="mt-4 pt-2 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5">
              <Code className="w-3 h-3" /> Code Snippet (Optional)
            </label>
            <textarea
              rows={2}
              value={clue.codeSnippet || ''}
              onChange={(e) => onUpdate('codeSnippet', e.target.value || undefined)}
              placeholder="e.g. print('Hello World')"
              className="w-full px-4 py-2.5 rounded-2xl focus:ring-2 focus:ring-turing-hotpink/60 font-mono text-xs text-amber-200 placeholder-white/25 outline-none resize-y"
              style={{ background: 'var(--host-surface-2)' }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" /> Image / Audio URL (Optional)
            </label>
            <input
              type="text"
              value={clue.imageUrl || ''}
              onChange={(e) => onUpdate('imageUrl', e.target.value || undefined)}
              placeholder="/packs/media/example.png"
              className="w-full px-4 py-2 rounded-full focus:ring-2 focus:ring-turing-hotpink/60 text-xs text-slate-200 placeholder-white/25 outline-none"
              style={{ background: 'var(--host-surface-2)' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
