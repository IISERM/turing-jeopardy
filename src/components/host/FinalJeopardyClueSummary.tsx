import React from 'react';
import type { FinalJeopardyClue } from '../../types/game';

interface FinalJeopardyClueSummaryProps {
  clue: FinalJeopardyClue;
  expand: boolean;
}

export const FinalJeopardyClueSummary: React.FC<FinalJeopardyClueSummaryProps> = ({
  clue,
  expand,
}) => (
  <div
    className={`grid grid-cols-1 md:grid-cols-2 gap-3 ${
      expand ? 'flex-1 min-h-[120px]' : 'shrink-0'
    }`}
  >
    <div
      className="p-3.5 flex flex-col min-h-0 overflow-y-auto"
      style={{
        background: 'var(--host-surface-2)',
        borderRadius: 'var(--radius-card-inner)',
        scrollbarWidth: 'thin',
      }}
    >
      <span
        className="text-[10px] uppercase font-bold tracking-wider block mb-1"
        style={{ color: 'rgba(255, 255, 255, 0.45)' }}
      >
        Final Clue
      </span>
      <p
        className="text-sm font-semibold leading-relaxed"
        style={{ color: 'rgba(255, 255, 255, 0.9)' }}
      >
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
      className="p-3.5 flex flex-col min-h-0 overflow-y-auto bg-emerald-500/10"
      style={{ borderRadius: 'var(--radius-card-inner)', scrollbarWidth: 'thin' }}
    >
      <span
        className="text-[10px] uppercase font-bold tracking-wider block mb-1"
        style={{ color: 'var(--color-award)' }}
      >
        Answer
      </span>
      <p
        className="text-base font-black leading-relaxed tracking-wide"
        style={{ color: 'var(--color-award)' }}
      >
        {clue.answerText}
      </p>
      {clue.probableAnswers && clue.probableAnswers.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {clue.probableAnswers.map((token) => (
            <span
              key={token}
              className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-award"
            >
              {token}
            </span>
          ))}
        </div>
      )}
    </div>
  </div>
);
