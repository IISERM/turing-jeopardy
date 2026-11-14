import React from 'react';
import { Clue } from '../../types/game';

interface ClueAnswerDisplayProps {
  clue: Clue;
}

export const ClueAnswerDisplay: React.FC<ClueAnswerDisplayProps> = ({ clue }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
      <div className="p-2.5 rounded-lg bg-host-canvas border border-host-hairline">
        <span className="text-[10px] uppercase tracking-wider block mb-0.5 text-white/50">
          Clue on Projector
        </span>
        <p className="text-sm font-semibold leading-relaxed font-clue text-white/90">
          {clue.clueText}
        </p>
        {clue.codeSnippet && (
          <pre className="mt-2 p-2 rounded font-mono text-xs overflow-x-auto bg-studio-black border border-host-hairline text-award">
            <code>{clue.codeSnippet}</code>
          </pre>
        )}
      </div>

      <div className="p-2.5 rounded-lg flex flex-col justify-between bg-emerald-500/10 border border-emerald-500/30">
        <div>
          <span className="text-[10px] uppercase tracking-wider block mb-0.5 text-award font-semibold">
            Secret Answer (Private)
          </span>
          <p className="text-base font-black tracking-wide font-clue text-award">
            {clue.answerText}
          </p>
        </div>
        {clue.hostNotes && (
          <p className="text-xs mt-1.5 italic pt-1 text-white/50 border-t border-emerald-500/20">
            Note: {clue.hostNotes}
          </p>
        )}
      </div>
    </div>
  );
};
