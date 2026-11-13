import React from 'react';
import { FinalJeopardyClue } from '../../types/game';
import { Trophy, Code, Image as ImageIcon } from 'lucide-react';

interface Props {
  finalJeopardy: FinalJeopardyClue;
  onUpdate: <K extends keyof FinalJeopardyClue>(field: K, value: FinalJeopardyClue[K]) => void;
}

export const FinalJeopardyEditor: React.FC<Props> = ({ finalJeopardy, onUpdate }) => {
  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="bg-[#0D1333] border border-[#25389C] rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#14248A] border border-[#FFD026]/40 flex items-center justify-center shrink-0">
          <Trophy className="w-5 h-5 text-[#FFD026]" />
        </div>
        <div>
          <h3
            className="font-black text-sm uppercase tracking-wider text-[#FFD026]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Final Jeopardy Configuration
          </h3>
          <p className="text-xs text-slate-300">
            Decisive final round clue. Contestants wager before the clue is revealed, followed by a 30-second think timer.
          </p>
        </div>
      </div>

      {/* Main Final Jeopardy Card */}
      <div className="bg-[#0B0F20] border border-[#1E2640] rounded-xl p-5 space-y-4">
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
            className="w-full px-3.5 py-2 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-[#FFD026] text-sm font-extrabold uppercase text-white tracking-wide outline-none"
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
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-[#25389C] focus:ring-1 focus:ring-[#FFD026]/40 text-sm text-slate-100 placeholder-slate-600 outline-none resize-y leading-relaxed"
          />
        </div>

        {/* Correct Answer */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Correct Answer (Host Solution)
          </label>
          <textarea
            rows={2}
            value={finalJeopardy.answerText}
            onChange={(e) => onUpdate('answerText', e.target.value)}
            placeholder="e.g. What is RSA?"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#070914] border border-[#1A3326] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 text-sm font-semibold text-emerald-300 placeholder-emerald-900/60 outline-none resize-y"
          />
        </div>

        {/* Optional Code / Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#161C33]">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5">
              <Code className="w-3 h-3" /> Code Snippet (Optional)
            </label>
            <input
              type="text"
              value={finalJeopardy.codeSnippet || ''}
              onChange={(e) => onUpdate('codeSnippet', e.target.value || undefined)}
              placeholder="Optional code snippet"
              className="w-full px-3 py-1.5 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-amber-500/60 font-mono text-xs text-amber-200 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" /> Image URL (Optional)
            </label>
            <input
              type="text"
              value={finalJeopardy.imageUrl || ''}
              onChange={(e) => onUpdate('imageUrl', e.target.value || undefined)}
              placeholder="/packs/media/final.png"
              className="w-full px-3 py-1.5 rounded-lg bg-[#070914] border border-[#1E2640] focus:border-[#25389C] font-mono text-xs text-slate-200 outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
