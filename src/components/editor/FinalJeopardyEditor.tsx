import React from 'react';
import { FinalJeopardyClue } from '../../types/game';
import { Trophy, Code, Image as ImageIcon } from 'lucide-react';

interface Props {
  finalJeopardy: FinalJeopardyClue;
  onUpdate: <K extends keyof FinalJeopardyClue>(field: K, value: FinalJeopardyClue[K]) => void;
}

export const FinalJeopardyEditor: React.FC<Props> = ({ finalJeopardy, onUpdate }) => {
  return (
    <div className="space-y-5">
      {/* Banner */}
      <div
        className="flex items-center gap-3.5"
        style={{
          background: 'var(--host-surface-1)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--host-card-padding)',
        }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'var(--turing-hotpink-soft)' }}
        >
          <Trophy className="w-5 h-5 text-[#FF5CA8]" />
        </div>
        <div>
          <h3 className="font-black text-sm uppercase tracking-wider text-white">
            Final Jeopardy Configuration
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--host-text-muted)' }}>
            Decisive final round clue. Contestants wager before the clue is revealed, followed by a 30-second think timer.
          </p>
        </div>
      </div>

      {/* Main Final Jeopardy Card */}
      <div
        className="space-y-4"
        style={{
          background: 'var(--host-surface-1)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--host-card-padding)',
        }}
      >
        {/* Category Title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Category Title
          </label>
          <input
            type="text"
            value={finalJeopardy.categoryTitle}
            onChange={(e) => onUpdate('categoryTitle', e.target.value)}
            placeholder="e.g. COMPUTATIONAL COMPLEXITY & CRYPTOGRAPHY"
            className="w-full px-4 py-2 rounded-full focus:ring-2 focus:ring-turing-hotpink/60 text-sm font-extrabold uppercase text-white tracking-wide outline-none placeholder-white/25"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>

        {/* Clue Text */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Clue Text (Presented on Stage)
          </label>
          <textarea
            rows={3}
            value={finalJeopardy.clueText}
            onChange={(e) => onUpdate('clueText', e.target.value)}
            placeholder="Enter the 30-second final question clue..."
            className="w-full px-4 py-2.5 rounded-2xl focus:ring-2 focus:ring-turing-hotpink/60 text-sm text-slate-100 placeholder-white/25 outline-none resize-y leading-relaxed"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>

        {/* Correct Answer */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-award">
            Correct Answer (Host Solution)
          </label>
          <textarea
            rows={2}
            value={finalJeopardy.answerText}
            onChange={(e) => onUpdate('answerText', e.target.value)}
            placeholder="e.g. What is RSA?"
            className="w-full px-4 py-2.5 rounded-2xl bg-emerald-500/10 focus:ring-2 focus:ring-emerald-500/50 text-sm font-semibold text-emerald-300 placeholder-emerald-300/30 outline-none resize-y"
          />
        </div>

        {/* Optional Code / Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5">
              <Code className="w-3 h-3" /> Code Snippet (Optional)
            </label>
            <input
              type="text"
              value={finalJeopardy.codeSnippet || ''}
              onChange={(e) => onUpdate('codeSnippet', e.target.value || undefined)}
              placeholder="Optional code snippet"
              className="w-full px-4 py-2 rounded-full focus:ring-2 focus:ring-turing-hotpink/60 font-mono text-xs text-amber-200 placeholder-white/25 outline-none"
              style={{ background: 'var(--host-surface-2)' }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" /> Image URL (Optional)
            </label>
            <input
              type="text"
              value={finalJeopardy.imageUrl || ''}
              onChange={(e) => onUpdate('imageUrl', e.target.value || undefined)}
              placeholder="/packs/media/final.png"
              className="w-full px-4 py-2 rounded-full focus:ring-2 focus:ring-turing-hotpink/60 text-xs text-slate-200 placeholder-white/25 outline-none"
              style={{ background: 'var(--host-surface-2)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
