import React, { useEffect, useState } from 'react';
import { FinalJeopardyClue } from '../../types/game';
import { Trophy, Code, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { parseProbableAnswersInput } from '../../utils/finalJeopardy';

interface Props {
  finalJeopardy: FinalJeopardyClue;
  onUpdate: <K extends keyof FinalJeopardyClue>(field: K, value: FinalJeopardyClue[K]) => void;
}

export const FinalJeopardyEditor: React.FC<Props> = ({ finalJeopardy, onUpdate }) => {
  const [probableText, setProbableText] = useState(() =>
    (finalJeopardy.probableAnswers ?? []).join(', ')
  );

  // Sync local text if pack is imported or reset externally
  useEffect(() => {
    const incoming = (finalJeopardy.probableAnswers ?? []).join(', ');
    if (
      parseProbableAnswersInput(probableText).join('|').toLowerCase() !==
      (finalJeopardy.probableAnswers ?? []).join('|').toLowerCase()
    ) {
      setProbableText(incoming);
    }
  }, [finalJeopardy.probableAnswers]);

  const parsedProbable = parseProbableAnswersInput(probableText);

  const handleProbableChange = (value: string) => {
    setProbableText(value);
    const parsed = parseProbableAnswersInput(value);
    onUpdate('probableAnswers', parsed.length > 0 ? parsed : undefined);
  };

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
            Final Jeopardy
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--host-text-muted)' }}>
            Teams wager before seeing the final clue, then get 30 seconds to answer.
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
        {/* Category */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Category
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

        {/* Clue */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Clue
          </label>
          <textarea
            rows={3}
            value={finalJeopardy.clueText}
            onChange={(e) => onUpdate('clueText', e.target.value)}
            placeholder="Write the final clue..."
            className="w-full px-4 py-2.5 rounded-2xl focus:ring-2 focus:ring-turing-hotpink/60 text-sm text-slate-100 placeholder-white/25 outline-none resize-y leading-relaxed"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>

        {/* Answer */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-award">
            Answer
          </label>
          <textarea
            rows={2}
            value={finalJeopardy.answerText}
            onChange={(e) => onUpdate('answerText', e.target.value)}
            placeholder="Write the answer..."
            className="w-full px-4 py-2.5 rounded-2xl bg-emerald-500/10 focus:ring-2 focus:ring-emerald-500/50 text-sm font-semibold text-emerald-300 placeholder-emerald-300/30 outline-none resize-y"
          />
        </div>

        {/* Probably Correct Answers (Host-only substring highlights) */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-award flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Probably Correct Answers
            </label>
            <span className="text-[10px]" style={{ color: 'var(--host-text-subtle)' }}>
              Comma or newline separated · matched on Host only
            </span>
          </div>
          <input
            type="text"
            value={probableText}
            onChange={(e) => handleProbableChange(e.target.value)}
            placeholder="e.g. RSA, Rivest, Shamir, Adleman"
            className="w-full px-4 py-2 rounded-full focus:ring-2 focus:ring-emerald-500/50 text-xs font-semibold text-emerald-200 placeholder-white/25 outline-none"
            style={{ background: 'var(--host-surface-2)' }}
          />
          {parsedProbable.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {parsedProbable.map((token) => (
                <span
                  key={token}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-award"
                >
                  {token}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Optional Code / Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5">
              <Code className="w-3 h-3" /> Code Snippet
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
              <ImageIcon className="w-3 h-3" /> Image URL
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
