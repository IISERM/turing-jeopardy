import React from 'react';
import { Clue } from '../../types/game';

interface ClueAnswerDisplayProps {
  clue: Clue;
}

export const ClueAnswerDisplay: React.FC<ClueAnswerDisplayProps> = ({ clue }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <div
        className="p-3"
        style={{
          background: 'var(--host-surface-2)',
          borderRadius: 'var(--radius-card-inner)',
        }}
      >
        <span className="text-[10px] uppercase tracking-wider block mb-0.5 text-white/50">
          Clue on Projector
        </span>
        <p className="text-sm font-semibold leading-relaxed text-white/90">
          {clue.clueText}
        </p>
        {clue.codeSnippet && (
          <pre
            className="mt-2 p-2.5 font-mono text-xs overflow-x-auto text-award"
            style={{
              background: 'var(--host-bg)',
              borderRadius: 'var(--radius-card-inner)',
            }}
          >
            <code>{clue.codeSnippet}</code>
          </pre>
        )}
      </div>

      <div
        className="p-3 flex flex-col justify-between bg-emerald-500/10"
        style={{ borderRadius: 'var(--radius-card-inner)' }}
      >
        <div>
          <span className="text-[10px] uppercase tracking-wider block mb-0.5 text-award font-semibold">
            Secret Answer (Private)
          </span>
          <p className="text-base font-black tracking-wide text-award">
            {clue.answerText}
          </p>
        </div>
        {clue.hostNotes && (
          <p className="text-xs mt-1.5 italic pt-1 text-white/55">
            Note: {clue.hostNotes}
          </p>
        )}
      </div>
    </div>
  );
};
